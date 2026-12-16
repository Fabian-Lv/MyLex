import json
import logging
import asyncio
import base64
import hashlib
import io
import time
from collections import OrderedDict
from openai import AsyncOpenAI
from app.core import redis as redis_module
from app.core.exceptions import ExternalServiceError
from app.schemas.ai import DictionaryRequest, GrammarRequest, CorrectorRequest, TranslationRequest
from app.schemas.chat import TTS_MAX_TEXT_LENGTH
from app.core.config import settings
from app.repositories.dictionaryApi_repository import DictionaryApiRepository
from app.prompts.ai_prompts import (
    get_ai_prompt,
    get_corrector_user_prompt,
    get_router_prompt,
    get_router_system_prompt,
    get_icebreaker_prompt,
    get_chat_prompt,
    get_chat_system_context_default
)
from app.core.api_key_manager import api_key_manager

logger = logging.getLogger(__name__)

_TTS_CACHE_TTL_SECONDS = 7 * 24 * 60 * 60
_TTS_MEMORY_CACHE_MAX_ITEMS = 256
_TTS_MEMORY_CACHE: OrderedDict[str, tuple[str, float]] = OrderedDict()


def _build_tts_cache_key(text: str, voice: str) -> str:
    digest = hashlib.sha256(f"{voice}:{text}".encode("utf-8")).hexdigest()
    return f"tts:v1:{voice}:{digest}"


async def _get_cached_tts(cache_key: str) -> str | None:
    now = time.monotonic()
    mem_entry = _TTS_MEMORY_CACHE.get(cache_key)
    if mem_entry is not None:
        audio_b64, expires_at = mem_entry
        if expires_at > now:
            _TTS_MEMORY_CACHE.move_to_end(cache_key)
            return audio_b64
        _TTS_MEMORY_CACHE.pop(cache_key, None)

    client = redis_module.redis_client
    if client is not None:
        try:
            cached = await client.get(cache_key)
            if cached:
                _set_memory_tts_cache(cache_key, cached)
                return cached
        except Exception as exc:
            logger.warning("Redis unavailable in _get_cached_tts; using in-memory fallback: %s", exc)
    return None


def _set_memory_tts_cache(cache_key: str, audio_b64: str) -> None:
    _TTS_MEMORY_CACHE[cache_key] = (audio_b64, time.monotonic() + _TTS_CACHE_TTL_SECONDS)
    _TTS_MEMORY_CACHE.move_to_end(cache_key)
    while len(_TTS_MEMORY_CACHE) > _TTS_MEMORY_CACHE_MAX_ITEMS:
        _TTS_MEMORY_CACHE.popitem(last=False)


async def _set_cached_tts(cache_key: str, audio_b64: str) -> None:
    _set_memory_tts_cache(cache_key, audio_b64)
    client = redis_module.redis_client
    if client is not None:
        try:
            await client.setex(cache_key, _TTS_CACHE_TTL_SECONDS, audio_b64)
        except Exception as exc:
            logger.warning("Redis unavailable in _set_cached_tts; cached in-memory only: %s", exc)

class AIService:
    def __init__(self):
        self.openai_model = "gpt-4o-mini"
        self.dict_repo = DictionaryApiRepository()

    def _get_prompt(self, context_type: str, language: str, target_lang: str, ai_language: str = "es") -> str:
        return get_ai_prompt(context_type, language, target_lang, ai_language)

    async def _call_llm(self, prompt: str, system_prompt: str, json_format: bool = True, temp: float = 0.1) -> str:
        max_retries = max(1, len(api_key_manager.get_all_keys()))
        last_error = None
        
        for attempt in range(max_retries):
            active_key = None
            try:
                active_key = api_key_manager.get_active_key()
                client = AsyncOpenAI(api_key=active_key)
                
                chat_completion = await client.chat.completions.create(
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": prompt}
                    ],
                    model=self.openai_model,
                    temperature=temp,
                    response_format={"type": "json_object"} if json_format else None,
                    max_tokens=2048,
                )
                result = chat_completion.choices[0].message.content or ""
                if json_format:
                    result = result.replace("```json", "").replace("```", "").strip()
                return result
            except Exception as e:
                error_msg = str(e).lower()
                print(f"[DEBUG AI Service OpenAI] API Error on attempt {attempt}: {e}", flush=True)
                if active_key and any(x in error_msg for x in ["rate limit", "429", "api_key", "api key", "401", "403", "insufficient_quota"]):
                    api_key_manager.mark_key_failed(active_key)
                    last_error = e
                    continue
                else:
                    raise ExternalServiceError(f"Error AI (OpenAI): {str(e)}")
                    
        raise ExternalServiceError(f"Error AI: All keys failed or rate limited. Last error: {str(last_error)}")

    # --- Dictionary Methods ---

    async def search_dictionary(self, request: DictionaryRequest, ai_language: str = "es"):
        clean_word = request.word.strip()
        
        # Enforce character limit for context
        if len(request.context) > 300:
            request.context = request.context[:300] + "..."
            
        if request.use_ai:
            has_context = bool(request.context.strip())

            # 1. Check cache if there is NO context
            if not has_context:
                from app.core.database import SessionLocal
                from app.models.vocabulary import CachedDictionaryWord
                try:
                    with SessionLocal() as db:
                        cached_word = db.query(CachedDictionaryWord).filter(
                            CachedDictionaryWord.word.ilike(clean_word),
                            CachedDictionaryWord.language == request.language,
                            CachedDictionaryWord.target_language == request.t_lang
                        ).first()
                        if cached_word:
                            print(f"[CACHE HIT] {clean_word}", flush=True)
                            return cached_word.response_json
                except Exception as e:
                    print(f"Error reading dictionary cache: {e}", flush=True)

            # 2. Prepare Prompt
            if has_context:
                prompt = (
                    f'PALABRA A DEFINIR: "{clean_word}"\n'
                    f"INFORMACIÓN DE CONTEXTO:\n"
                    f'1. Párrafo original: "{request.context}"\n'
                    f'2. Título de la web: "{request.title}"'
                )
            else:
                prompt = f'PALABRA A DEFINIR: "{clean_word}"\n(Sin contexto adicional proporcionado.)'
            sys_prompt = self._get_prompt("dictionary", request.language, request.t_lang, ai_language)
            
            resp_str = await self._call_llm(prompt, sys_prompt, json_format=True)
            print(f"--- [AI DICTIONARY RAW RESPONSE] ---\n{resp_str}\n------------------------------------", flush=True)
            try:
                parsed = json.loads(resp_str)
                if isinstance(parsed, list):
                    result_array = parsed
                elif isinstance(parsed, dict):
                    result_array = parsed.get("result")
                    if result_array is None:
                        result_array = [parsed] if ("name" in parsed or "meaning" in parsed) else []
                    elif isinstance(result_array, dict):
                        result_array = [result_array]
                else:
                    result_array = []
                
                print(f"--- [AI DICTIONARY PARSED JSON] ---\n{json.dumps(result_array, indent=2, ensure_ascii=False)}\n-----------------------------------", flush=True)
                
                # 3. Save to cache if NO context and no error
                if not has_context and isinstance(result_array, list) and len(result_array) > 0 and not result_array[0].get("error"):
                    try:
                        with SessionLocal() as db:
                            exists = db.query(CachedDictionaryWord).filter(
                                CachedDictionaryWord.word.ilike(clean_word),
                                CachedDictionaryWord.language == request.language,
                                CachedDictionaryWord.target_language == request.t_lang
                            ).first()
                            
                            if not exists:
                                new_cache = CachedDictionaryWord(
                                    word=clean_word.lower(),
                                    language=request.language,
                                    target_language=request.t_lang,
                                    response_json=result_array
                                )
                                db.add(new_cache)
                                db.commit()
                                print(f"[CACHE SAVED] {clean_word}", flush=True)
                    except Exception as e:
                        print(f"Error saving dictionary cache: {e}", flush=True)

                return result_array
            except Exception as e:
                print(f"Failed to parse AI Dictionary Response: {e}", flush=True)
                return [{"error": "Error processing definition."}]
        else:
            traditional_data = await self.dict_repo.get_word_data(clean_word, request.language)
            if not traditional_data:
                return [{"error": "Word not found in traditional dictionary."}]
            return traditional_data

    # --- Grammar Analysis Methods ---

    async def analyze_grammar(self, request: GrammarRequest, ai_language: str = "es"):
        clean_text = request.text.strip()
        sys_prompt = self._get_prompt("grammar", "auto", "es", ai_language)
        resp_str = await self._call_llm(clean_text, sys_prompt, json_format=True)
        try:
            parsed = json.loads(resp_str)
            return {
                "status": True,
                "data": parsed
            }
        except Exception as e:
            return {"status": False, "message": "Error procesando la respuesta de la IA."}

    # --- Corrector Methods ---

    async def correct_text(self, request: CorrectorRequest, ai_language: str = "es"):
        print(ai_language)
        prompt = get_corrector_user_prompt(request.userText, request.targetWords, ai_language)
        sys_prompt = self._get_prompt("corrector", "auto", "es", ai_language)
        resp_str = await self._call_llm(prompt, sys_prompt, json_format=True, temp=0.6)
        try:
            raw_response = resp_str.replace("```json", "").replace("```", "").strip()
            parsed = json.loads(raw_response)
            return {
                "status": True,
                "response": parsed
            }
        except Exception as e:
            return {
                "status": False,
                "message": "Error procesando la correcciÃ³n."
            }

    # --- Translation Methods ---

    async def translate_text(self, request: TranslationRequest, ai_language: str = "es"):
        clean_text = request.text.strip()
        sys_prompt = self._get_prompt("translation", request.source, request.target, ai_language)
        resp_str = await self._call_llm(clean_text, sys_prompt, json_format=True)
        try:
            parsed = json.loads(resp_str)
            return {"status": True, "translation": parsed.get("translation", "")}
        except:
            return {"status": False, "message": "Error translating text."}

    async def how_to_say(self, phrase: str, source_lang: str, target_lang: str, use_ai: bool = True, ai_language: str = "es"):
        if not use_ai:
            sys_prompt = self._get_prompt("translation", source_lang, target_lang, ai_language)
            resp_str = await self._call_llm(phrase.strip(), sys_prompt, json_format=True)
            try:
                raw = resp_str.replace("```json", "").replace("```", "").strip()
                parsed = json.loads(raw)
                return {"status": True, "variations": [{"nuance": "Direct", "translation": parsed.get("translation", ""), "explanation": "", "example": ""}]}
            except Exception as e:
                print(f"[HOW_TO_SAY FALLBACK JSON ERROR]: {e} | RAW: {resp_str}", flush=True)
                return {"status": False, "message": "Error translating text."}
        
        from app.prompts.ai_prompts import get_how_to_say_prompt, get_how_to_say_system_prompt
        prompt = get_how_to_say_prompt(phrase.strip(), source_lang, target_lang, ai_language)
        sys_prompt = get_how_to_say_system_prompt(ai_language)
        
        resp_str = await self._call_llm(prompt, sys_prompt, json_format=True, temp=0.6)
        print(f"--- [HOW_TO_SAY RAW RESP] ---\n{resp_str}\n-----------------------------", flush=True)
        try:
            parsed = json.loads(resp_str)
            return {"status": True, "variations": parsed.get("variations", [])}
        except Exception as e:
            print(f"[HOW_TO_SAY JSON ERROR]: {e}", flush=True)
            return {"status": False, "message": "Error generating AI response."}

    # --- Speech to Text (OpenAI Whisper) ---

    async def transcribe_audio(self, audio_bytes: bytes, filename: str = "audio.webm", language: str = None) -> str:
        """
        Transcribes user voice audio into text using OpenAI Whisper API.
        """
        max_retries = max(1, len(api_key_manager.get_all_keys()))
        last_error = None
        
        for attempt in range(max_retries):
            active_key = None
            try:
                active_key = api_key_manager.get_active_key()
                client = AsyncOpenAI(api_key=active_key)
                
                audio_file = io.BytesIO(audio_bytes)
                audio_file.name = filename
                
                transcription = await client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    language=language if language and len(language) == 2 else None
                )
                return transcription.text.strip()
            except Exception as e:
                error_msg = str(e).lower()
                print(f"[DEBUG OpenAI Whisper Error] Attempt {attempt}: {e}", flush=True)
                if active_key and any(x in error_msg for x in ["rate limit", "429", "api_key", "api key", "401", "403", "insufficient_quota"]):
                    api_key_manager.mark_key_failed(active_key)
                    last_error = e
                    continue
                else:
                    raise ExternalServiceError(f"Error AI Transcription: {str(e)}")
                    
        raise ExternalServiceError(f"Error AI Transcription: All keys failed. Last error: {str(last_error)}")

    # --- Text to Speech (OpenAI TTS) ---

    async def synthesize_speech_ai(
        self,
        text: str,
        voice_gender: str = "female",
        voice_personality: str = "warm",
        voice: str = None,
    ) -> dict:
        """
        Synthesizes neural speech using OpenAI TTS.
        Returns: {"status": True, "audio_b64": str, "mime_type": "audio/mp3"}
        """
        max_retries = max(1, len(api_key_manager.get_all_keys()))
        last_error = None

        valid_voices = {"alloy", "echo", "fable", "onyx", "nova", "shimmer"}
        if voice and voice.lower() in valid_voices:
            selected_voice = voice.lower()
        else:
            selected_voice = "nova" if voice_gender == "female" else "onyx"

        clean_text = (text or "").strip()[:TTS_MAX_TEXT_LENGTH]
        cache_key = _build_tts_cache_key(clean_text, selected_voice)
        cached_b64 = await _get_cached_tts(cache_key)
        if cached_b64:
            return {
                "status": True,
                "audio_b64": cached_b64,
                "mime_type": "audio/mp3"
            }

        for attempt in range(max_retries):
            active_key = None
            try:
                active_key = api_key_manager.get_active_key()
                client = AsyncOpenAI(api_key=active_key)
                
                response = await client.audio.speech.create(
                    model="tts-1",
                    voice=selected_voice,
                    input=clean_text,
                    response_format="mp3"
                )
                
                audio_bytes = response.content
                audio_b64 = base64.b64encode(audio_bytes).decode("utf-8")
                await _set_cached_tts(cache_key, audio_b64)
                
                return {
                    "status": True,
                    "audio_b64": audio_b64,
                    "mime_type": "audio/mp3"
                }
            except Exception as e:
                error_msg = str(e).lower()
                print(f"[DEBUG OpenAI TTS Error] Attempt {attempt}: {e}", flush=True)
                if active_key and any(x in error_msg for x in ["rate limit", "429", "api_key", "api key", "401", "403", "insufficient_quota"]):
                    api_key_manager.mark_key_failed(active_key)
                    last_error = e
                    continue
                else:
                    raise ExternalServiceError(f"Error AI TTS: {str(e)}")

        raise ExternalServiceError(f"Error AI TTS: All keys failed. Last error: {str(last_error)}")

    async def select_ai_to_reply(self, room_context: str, user_message: str, ai_participants: list, ai_language: str = "es") -> list[int]:
        if len(ai_participants) == 1:
            return [ai_participants[0].id]
            
        participants_info = [{"id": p.id, "name": p.ai_name, "role": p.role, "personality": p.ai_personality} for p in ai_participants]
        prompt = get_router_prompt(room_context, user_message, json.dumps(participants_info), ai_language)
        sys_prompt = get_router_system_prompt(ai_language)
        
        resp_str = await self._call_llm(prompt, sys_prompt, json_format=True, temp=0.2)
        try:
            parsed = json.loads(resp_str)
            if "selected_ids" in parsed and isinstance(parsed["selected_ids"], list):
                return parsed["selected_ids"]
            if "selected_id" in parsed:
                return [parsed["selected_id"]]
            return [ai_participants[0].id]
        except Exception as e:
            print(f"Router AI Error: {e}")
            return [ai_participants[0].id]

    async def generate_icebreaker_message(self, chat_context: str, vocabulary: list[str], language: str, participants_info: str, ai_language: str = "es") -> str:
        vocab_str = ", ".join(vocabulary) if vocabulary else "vocabulario bÃ¡sico"
        prompt = get_icebreaker_prompt(chat_context, vocab_str, language, participants_info, ai_language)
        sys_prompt = f"You are a creative writer. You must generate the text ONLY in {language}." if ai_language == "en" else f"Eres un escritor creativo. Debes generar el texto ÃšNICAMENTE en {language}."
        
        try:
            return await self._call_llm(prompt, sys_prompt, json_format=False, temp=0.7)
        except Exception as e:
            print(f"Error en generate_icebreaker_message: {e}")
            return "Â¡Hola! Estoy listo para empezar a hablar."
