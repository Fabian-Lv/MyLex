import asyncio
import json
import logging
import os
import random
from typing import Dict, Any, List, Optional
from fastapi import HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.config import settings

from app.models.exam import ExamExercise, SpeakingExercise
from app.models.word_stats import ErrorLog
from app.models.vocabulary import Word, VocabularyList
from app.repositories.word_stats_repository import WordStatsRepository
from app.services.core.ai_service import AIService
from app.services.core.json_bank_service import append_items_to_json_bank, get_exam_part_max_limit
from app.prompts.exam_prompts import (
    get_reading_exercise_prompts,
    get_writing_evaluation_prompts,
    get_listening_exercise_prompts,
    get_listening_first_item_prompts,
    get_listening_remaining_items_prompts,
    get_speaking_analysis_prompts,
    get_speaking_partner_turn_prompts,
)
from app.schemas.exam_schema import (
    ReadingExerciseResponse, SubmitReadingRequest, SubmitReadingResponse, ReadingResultDetail,
    WritingFcePromptResponse, SubmitWritingFceRequest, WritingFceFeedbackResponse,
    ListeningExerciseResponse, SubmitListeningRequest, SubmitListeningResponse,
    SpeakingExerciseResponse, AnalyzeSpeakingRequest, SpeakingAnalysisResponse,
    PronunciationTip, PartnerTurnRequest, PartnerTurnResponse
)


logger = logging.getLogger(__name__)


class ListeningExamMixin:
    @staticmethod
    def _parse_listening_part(section: Optional[str]) -> Optional[int]:
        if section and section.startswith("listening_part"):
            try:
                p = int(section.replace("listening_part", ""))
                return p if 1 <= p <= 4 else None
            except ValueError:
                return None
        return None

    @staticmethod
    def _is_valid_listening_content(part: int, content: Any) -> bool:
        if not isinstance(content, dict):
            return False
        if part == 1:
            return isinstance(content.get("extracts"), list) and len(content["extracts"]) > 0
        if part == 2:
            return bool(content.get("gaps")) and bool(content.get("audio_text"))
        if part == 3:
            return bool(content.get("speakers")) and bool(content.get("statements"))
        if part == 4:
            return bool(content.get("questions")) and bool(content.get("audio_text"))
        return False

    async def get_listening_exercise(
        self,
        db: Session,
        user_id: str,
        part: int,
        mode: str = "bank",
        progressive: bool = False,
    ) -> ListeningExerciseResponse:
        sec = f"listening_part{part}"
        stats_repo = WordStatsRepository(db)

        # Recovery from user mistakes in this exact menu (only valid full exercises)
        raw_failed = stats_repo.get_failed_exercises_for_menu(user_id=user_id, source_exercise=sec, limit=5)
        failed = [
            f for f in raw_failed
            if self._is_valid_listening_content(part, f.get("full_content") or f)
        ]
        if mode == "errors":
            if not failed:
                raise HTTPException(status_code=404, detail="No recorded errors found for this listening section yet.")
            selected_fail = random.choice(failed)
            fail_content = selected_fail.get("full_content") or selected_fail
            return self._format_listening_response(None, part, "bank", fail_content)

        if mode == "bank" and failed and random.random() < 0.35:
            selected_fail = random.choice(failed)
            fail_content = selected_fail.get("full_content") or selected_fail
            return self._format_listening_response(None, part, "bank", fail_content)

        if mode == "bank":
            self._ensure_section_seeded(db, sec)
            all_exercises = [
                item for item in db.query(ExamExercise).filter(ExamExercise.section == sec).all()
                if self._is_valid_listening_content(part, item.content)
            ]
            ex = None
            if all_exercises:
                history_map = stats_repo.get_exercise_history_map(user_id, sec)
                chosen = stats_repo.select_adaptive_items(
                    items=all_exercises,
                    key_fn=lambda item: str(item.id),
                    history_map=history_map,
                    limit=1,
                )
                ex = chosen[0] if chosen else random.choice(all_exercises)
            if ex:
                cached = self._listening_content_cache.get(ex.id)
                content = dict(cached or ex.content or {})
                content, _ = await self._ensure_listening_audio_cached(db, ex, part, content)
                self._listening_content_cache[ex.id] = content
                return self._format_listening_response(ex.id, part, "bank", content)

            if settings.ENVIRONMENT != "production":
                json_items = [
                    item for item in self._load_exam_json(sec)
                    if self._is_valid_listening_content(part, item)
                ]
                if json_items:
                    content = random.choice(json_items)
                    return self._format_listening_response(None, part, "bank", content)

        # AI Mode or fallback
        return await self._generate_ai_listening_exercise(db, user_id, part, progressive=progressive)

    def _format_listening_response(
        self,
        ex_id: Optional[int],
        part: int,
        mode: str,
        content: Dict[str, Any],
        is_partial: bool = False,
        expected_total: Optional[int] = None,
        language: Optional[str] = None,
    ) -> ListeningExerciseResponse:
        lang = (language or content.get("language") or "en").strip().lower()
        title = content.get("title", f"Listening Part {part}")
        instructions = content.get("instructions", "Listen to the recording. You will hear each piece twice.")

        # Strip answer keys from student payload & attach pre-generated audio URLs if present
        ex_key = f"ex_{ex_id}" if ex_id else None
        sanitized_extracts = None
        if "extracts" in content and content["extracts"]:
            sanitized_extracts = []
            for ext in content["extracts"]:
                item = {k: v for k, v in ext.items() if k not in ["answer", "explanation"]}
                if ex_key:
                    resolved = self._resolve_audio_url(ex_key, f"extract_{ext.get('number', '')}", part=part, language=lang)
                    if resolved:
                        item["audio_url"] = resolved
                sanitized_extracts.append(item)

        sanitized_gaps = None
        if "gaps" in content and content["gaps"]:
            sanitized_gaps = [
                {k: v for k, v in g.items() if k not in ["answer", "explanation"]}
                for g in content["gaps"]
            ]

        sanitized_speakers = None
        if "speakers" in content and content["speakers"]:
            sanitized_speakers = []
            for spk in content["speakers"]:
                item = {k: v for k, v in spk.items() if k not in ["answer", "explanation"]}
                if ex_key:
                    resolved = self._resolve_audio_url(ex_key, f"speaker_{spk.get('speaker_id', '')}", part=part, language=lang)
                    if resolved:
                        item["audio_url"] = resolved
                sanitized_speakers.append(item)

        sanitized_questions = None
        if "questions" in content and content["questions"]:
            sanitized_questions = [
                {k: v for k, v in q.items() if k not in ["answer", "explanation"]}
                for q in content["questions"]
            ]

        master_audio_url = (
            (self._resolve_audio_url(ex_key, "master", part=part, language=lang) if ex_key else None)
            or content.get("audio_url")
        )

        return ListeningExerciseResponse(
            id=ex_id,
            part=part,
            title=title,
            instructions=instructions,
            mode=mode,
            audio_text=content.get("audio_text"),
            audio_url=master_audio_url,
            voice_gender=content.get("voice_gender"),
            extracts=sanitized_extracts,
            gaps=sanitized_gaps,
            speakers=sanitized_speakers,
            statements=content.get("statements"),
            questions=sanitized_questions,
            is_partial=is_partial,
            expected_total=expected_total,
        )

    def _normalize_ai_listening_content(self, part: int, content: Dict[str, Any]) -> Dict[str, Any]:
        if not isinstance(content, dict):
            raise HTTPException(status_code=500, detail="AI returned invalid listening JSON structure.")

        if part == 1:
            if not content.get("extracts"):
                alt = content.get("questions") or content.get("items") or content.get("situations")
                if isinstance(alt, list):
                    content["extracts"] = alt
            if not content.get("extracts"):
                raise HTTPException(status_code=500, detail="AI listening Part 1 response missing extracts.")
        elif part == 2:
            if not content.get("gaps") or not content.get("audio_text"):
                raise HTTPException(status_code=500, detail="AI listening Part 2 response missing audio_text or gaps.")
        elif part == 3:
            if not content.get("speakers") or not content.get("statements"):
                raise HTTPException(status_code=500, detail="AI listening Part 3 response missing speakers or statements.")
        elif part == 4:
            if not content.get("questions") or not content.get("audio_text"):
                raise HTTPException(status_code=500, detail="AI listening Part 4 response missing audio_text or questions.")

        return content

    async def _synthesize_content_audio(
        self,
        ex_id: int,
        part: Optional[int],
        content: Dict[str, Any],
        voice: str = "nova",
        force: bool = False,
        language: Optional[str] = None,
    ) -> tuple[Dict[str, Any], List[str]]:
        """
        Synthesizes missing (or all if force=True) MP3 audio files for a listening exercise
        into `data/exam_audio/<lang>/listening_part{part}/ex_{id}/` using concurrent TTS calls.
        """
        from app.core.api_key_manager import api_key_manager
        from openai import AsyncOpenAI

        active_key = api_key_manager.get_active_key()
        if not active_key:
            raise HTTPException(status_code=503, detail="No OpenAI API key configured for audio generation.")

        from app.services.core.storage_service import storage_service

        client = AsyncOpenAI(api_key=active_key)
        lang = (language or content.get("language") or "en").strip().lower()
        ex_key = f"ex_{ex_id}"
        target_dir = self._get_part_audio_dir(part, exercise_key=ex_key, language=lang)
        key_prefix = (
            f"exam_audio/{lang}/listening_part{part}/{ex_key}"
            if part in (1, 2, 3, 4)
            else f"exam_audio/{lang}/{ex_key}"
        )
        generated_files: List[str] = []

        def _voice_for_gender(gender: Optional[str]) -> str:
            g = (gender or "").strip().lower()
            if g == "female":
                return "nova"
            if g == "male":
                return "onyx"
            return voice

        async def _synthesize_item(target_dict: Dict[str, Any], text: str, item_key: str, gender: Optional[str]):
            filename = f"{item_key}.mp3"
            storage_key = f"{key_prefix}/{filename}"
            local_path = os.path.join(target_dir, filename)
            if not force and storage_service.exists(storage_key, local_path=local_path):
                target_dict["audio_url"] = storage_service.get_url(storage_key)
                return
            resp = await client.audio.speech.create(
                model="tts-1",
                voice=_voice_for_gender(gender),
                input=text[:4096],
            )
            url = storage_service.upload_bytes(
                storage_key, resp.content, content_type="audio/mpeg", local_path=local_path
            )
            target_dict["audio_url"] = url
            generated_files.append(url)

        tasks = []
        if content.get("audio_text"):
            tasks.append(_synthesize_item(content, content["audio_text"], "master", content.get("voice_gender")))

        if isinstance(content.get("extracts"), list):
            for ext in content["extracts"]:
                if ext.get("audio_text"):
                    tasks.append(
                        _synthesize_item(
                            ext,
                            ext["audio_text"],
                            f"extract_{ext.get('number', '')}",
                            ext.get("voice_gender"),
                        )
                    )

        if isinstance(content.get("speakers"), list):
            for spk in content["speakers"]:
                if spk.get("audio_text"):
                    tasks.append(
                        _synthesize_item(
                            spk,
                            spk["audio_text"],
                            f"speaker_{spk.get('speaker_id', '')}",
                            spk.get("voice_gender"),
                        )
                    )

        if tasks:
            await asyncio.gather(*tasks)

        return content, generated_files

    def _listening_has_missing_audio(
        self, ex_id: int, part: int, content: Dict[str, Any], language: Optional[str] = None
    ) -> bool:
        """Returns True if any audio script in `content` lacks a cached MP3 file."""
        lang = (language or content.get("language") or "en").strip().lower()
        ex_key = f"ex_{ex_id}"
        if content.get("audio_text") and not self._resolve_audio_url(ex_key, "master", part=part, language=lang):
            return True
        if isinstance(content.get("extracts"), list):
            for ext in content["extracts"]:
                if ext.get("audio_text") and not self._resolve_audio_url(
                    ex_key, f"extract_{ext.get('number', '')}", part=part, language=lang
                ):
                    return True
        if isinstance(content.get("speakers"), list):
            for spk in content["speakers"]:
                if spk.get("audio_text") and not self._resolve_audio_url(
                    ex_key, f"speaker_{spk.get('speaker_id', '')}", part=part, language=lang
                ):
                    return True
        return False

    async def _ensure_listening_audio_cached(
        self, db: Session, ex: ExamExercise, part: int, content: Dict[str, Any], language: Optional[str] = None
    ) -> tuple[Dict[str, Any], List[str]]:
        """
        Ensures audio files exist in the predefined folder for `ex`.
        If missing and an API key is configured, generates and caches them silently.
        """
        lang = (language or content.get("language") or "en").strip().lower()
        if not self._listening_has_missing_audio(ex.id, part, content, language=lang):
            return content, []

        try:
            updated_content, generated = await self._synthesize_content_audio(
                ex.id, part, content, force=False, language=lang
            )
            if generated:
                ex.content = updated_content
                db.commit()
            return updated_content, generated
        except Exception as e:
            logger.warning(f"Could not auto-cache audio for listening exercise {ex.id}: {e}")
            return content, []

    async def generate_missing_audio_for_section(
        self,
        db: Session,
        section: str,
        part: int,
        voice: str = "nova",
        limit: Optional[int] = None,
        language: str = "en",
    ) -> Dict[str, Any]:
        """
        Generates missing MP3 audio files for all stored ExamExercise rows matching
        `<section>_part<part>` (currently supports 'listening', parts 1-4).
        """
        normalized_section = section.strip().lower()
        if normalized_section == "speaking":
            return await self.generate_missing_speaking_audio(part=part, limit=limit, language=language)
        if normalized_section != "listening":
            raise HTTPException(
                status_code=400,
                detail="Only 'listening' and 'speaking' sections are supported for batch audio generation.",
            )
        if not (1 <= part <= 4):
            raise HTTPException(
                status_code=400,
                detail="Listening part number must be between 1 and 4.",
            )

        section_key = f"listening_part{part}"
        exercises = (
            db.query(ExamExercise)
            .filter(ExamExercise.section == section_key)
            .order_by(ExamExercise.id.asc())
            .all()
        )

        checked = 0
        updated_ids: List[int] = []
        skipped_ids: List[int] = []
        failed: List[Dict[str, Any]] = []
        generated_files: List[str] = []

        for ex in exercises:
            if limit is not None and len(updated_ids) >= limit:
                break
            checked += 1
            content = dict(ex.content or {})
            ex_lang = (content.get("language") or language or "en").strip().lower()
            if not self._listening_has_missing_audio(ex.id, part, content, language=ex_lang):
                skipped_ids.append(ex.id)
                continue

            try:
                updated_content, files = await self._synthesize_content_audio(
                    ex.id, part, content, voice=voice, force=False, language=ex_lang
                )
                ex.content = updated_content
                db.commit()
                self._listening_content_cache[ex.id] = updated_content
                updated_ids.append(ex.id)
                generated_files.extend(files)
            except HTTPException:
                raise
            except Exception as e:
                db.rollback()
                logger.warning(f"Failed generating missing audio for exercise {ex.id}: {e}")
                failed.append({"exercise_id": ex.id, "error": str(e)})

        return {
            "status": "success",
            "section": section_key,
            "checked_exercises": checked,
            "updated_exercises": len(updated_ids),
            "updated_exercise_ids": updated_ids,
            "skipped_exercises": len(skipped_ids),
            "failed_exercises": failed,
            "generated_files": generated_files,
        }

    async def generate_audio_for_listening_exercise(
        self, db: Session, exercise_id: int, voice: str = "alloy", language: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Pre-generates MP3 audio files for a stored Listening ExamExercise into `data/exam_audio/<lang>/listening_part{part}/`
        so subsequent playback uses static files instead of calling live TTS.
        """
        ex = db.query(ExamExercise).filter(ExamExercise.id == exercise_id).first()
        if not ex:
            raise HTTPException(status_code=404, detail="Listening exercise not found.")

        part = self._parse_listening_part(ex.section)
        content = dict(ex.content or {})
        content, generated_files = await self._synthesize_content_audio(
            ex.id, part, content, voice=voice, force=True, language=language
        )
        ex.content = content
        db.commit()
        self._listening_content_cache[ex.id] = content
        return {"status": "success", "exercise_id": ex.id, "generated_files": generated_files}

    @staticmethod
    def _get_listening_target_words(db: Session, user_id: str) -> List[str]:
        """Combine listening-only errors (incl. marked difficult words) with user vocabulary."""
        stats_repo = WordStatsRepository(db)
        listening_errors = stats_repo.get_error_words_for_skill(
            user_id=user_id, skill="listening", limit=8
        )
        vocab_words = stats_repo.get_user_vocab_words(user_id=user_id, limit=6)
        combined: List[str] = []
        seen = set()
        for w in listening_errors + vocab_words:
            key = w.strip().lower()
            if key and key not in seen:
                seen.add(key)
                combined.append(w)
        return combined[:12]

    async def _generate_ai_listening_exercise(
        self, db: Session, user_id: str, part: int, progressive: bool = False
    ) -> ListeningExerciseResponse:
        trouble_words = self._get_listening_target_words(db, user_id)

        is_partial = bool(progressive and part in (1, 3))
        expected_total = 8 if part == 1 else (5 if part == 3 else None)

        if is_partial:
            system_prompt, user_prompt = get_listening_first_item_prompts(part, trouble_words)
        else:
            system_prompt, user_prompt = get_listening_exercise_prompts(part, trouble_words)

        raw_json = await self.ai._call_llm(user_prompt, system_prompt, json_format=True)
        content = self._normalize_ai_listening_content(part, json.loads(raw_json))

        new_ex = ExamExercise(section=f"listening_part{part}", content=content, level="B2")
        db.add(new_ex)
        db.commit()
        db.refresh(new_ex)

        content, _ = await self._ensure_listening_audio_cached(db, new_ex, part, dict(new_ex.content or {}))
        self._listening_content_cache[new_ex.id] = content

        if not is_partial:
            self._save_ai_exercise_to_json(f"listening_part{part}", content)

        return self._format_listening_response(
            new_ex.id,
            part,
            "ai",
            content,
            is_partial=is_partial,
            expected_total=expected_total if is_partial else None,
        )

    async def generate_remaining_listening_items(
        self, db: Session, user_id: str, exercise_id: int
    ) -> ListeningExerciseResponse:
        """
        Generates the remaining extracts (2..8 for Part 1) or speakers (2..5 for Part 3)
        and their AI voices in parallel, caches them on disk & DB, and returns the full exercise.
        """
        ex = db.query(ExamExercise).filter(ExamExercise.id == exercise_id).first()
        if not ex:
            raise HTTPException(status_code=404, detail="Listening exercise not found.")

        part = self._parse_listening_part(ex.section)
        if part not in (1, 3):
            content = dict(ex.content or {})
            content, _ = await self._ensure_listening_audio_cached(db, ex, part or 2, content)
            self._listening_content_cache[ex.id] = content
            return self._format_listening_response(ex.id, part or 2, "ai", content, is_partial=False)

        content = dict(self._listening_content_cache.get(ex.id) or ex.content or {})
        expected_total = 8 if part == 1 else 5
        key_name = "extracts" if part == 1 else "speakers"
        current_items = list(content.get(key_name) or [])

        if len(current_items) < expected_total:
            trouble_words = self._get_listening_target_words(db, user_id)
            system_prompt, user_prompt = get_listening_remaining_items_prompts(part, content, trouble_words)
            raw_json = await self.ai._call_llm(user_prompt, system_prompt, json_format=True)
            extra = json.loads(raw_json)
            new_items = extra.get(key_name) or []

            id_field = "number" if part == 1 else "speaker_id"
            existing_ids = {item.get(id_field) for item in current_items}
            for idx, item in enumerate(new_items):
                if item.get(id_field) in existing_ids or not item.get(id_field):
                    item[id_field] = len(current_items) + 1
                existing_ids.add(item.get(id_field))
                current_items.append(item)

            content[key_name] = current_items[:expected_total]
            ex.content = content
            db.commit()

        content, _ = await self._ensure_listening_audio_cached(db, ex, part, content)
        ex.content = content
        db.commit()
        self._listening_content_cache[ex.id] = content

        if len(content.get(key_name) or []) >= expected_total:
            self._save_ai_exercise_to_json(f"listening_part{part}", content)

        return self._format_listening_response(
            ex.id, part, "ai", content, is_partial=False, expected_total=expected_total
        )

    def submit_listening_exercise(
        self, db: Session, user_id: str, request: SubmitListeningRequest
    ) -> SubmitListeningResponse:
        part = request.part
        content = None

        if request.exercise_id:
            ex = db.query(ExamExercise).filter(ExamExercise.id == request.exercise_id).first()
            if ex:
                content = ex.content
        if not content and request.content_cache:
            content = request.content_cache
        if not content:
            json_items = self._load_exam_json(f"listening_part{part}")
            if json_items:
                content = json_items[0]

        if not content:
            return SubmitListeningResponse(score=0, total=0, percentage=0.0, results=[], script="")

        results: List[Dict[str, Any]] = []
        score = 0
        full_script = content.get("audio_text") or ""

        if part == 1:
            extracts = content.get("extracts", [])
            for ext in extracts:
                n_str = str(ext.get("number", 1))
                user_val = request.answers.get(n_str, "").strip()
                correct_val = ext.get("answer", "").strip()

                is_correct = (
                    user_val.upper() == correct_val.upper() or
                    correct_val.upper().startswith(user_val.upper())
                )
                if is_correct:
                    score += 1
                else:
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise="listening_part1",
                        error_category="listening_comprehension",
                        error_type="exercise",
                        user_input=user_val,
                        correct_answer=correct_val,
                        explanation=None,
                        exercise_data={
                            "part": 1,
                            "failed_item": n_str,
                            "full_content": content
                        }
                    ))
                results.append({
                    "item_id": n_str,
                    "user_answer": user_val,
                    "correct_answer": correct_val,
                    "is_correct": is_correct,
                    "explanation": ext.get("explanation")
                })
            full_script = "\n\n".join([f"Extract {e.get('number')}: {e.get('audio_text', '')}" for e in extracts])

        elif part == 2:
            gaps = content.get("gaps", [])
            for g in gaps:
                n_str = str(g.get("number", 1))
                user_val = request.answers.get(n_str, "").strip().lower()
                correct_val = g.get("answer", "").strip().lower()

                is_correct = user_val == correct_val
                if is_correct:
                    score += 1
                else:
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise="listening_part2",
                        error_category="listening_comprehension",
                        error_type="exercise",
                        word_name=correct_val if len(correct_val.split()) <= 2 else None,
                        user_input=user_val,
                        correct_answer=correct_val,
                        explanation=None,
                        exercise_data={
                            "part": 2,
                            "failed_item": n_str,
                            "full_content": content
                        }
                    ))
                results.append({
                    "item_id": n_str,
                    "prompt": g.get("prompt"),
                    "user_answer": user_val,
                    "correct_answer": correct_val,
                    "is_correct": is_correct,
                    "explanation": g.get("explanation")
                })

        elif part == 3:
            speakers = content.get("speakers", [])
            for spk in speakers:
                s_id = str(spk.get("speaker_id", 1))
                user_val = request.answers.get(s_id, "").strip().upper()
                correct_val = spk.get("answer", "").strip().upper()

                is_correct = user_val == correct_val
                if is_correct:
                    score += 1
                else:
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise="listening_part3",
                        error_category="listening_comprehension",
                        error_type="exercise",
                        user_input=user_val,
                        correct_answer=correct_val,
                        explanation=None,
                        exercise_data={
                            "part": 3,
                            "failed_item": s_id,
                            "full_content": content
                        }
                    ))
                results.append({
                    "item_id": f"Speaker {s_id}",
                    "user_answer": user_val,
                    "correct_answer": correct_val,
                    "is_correct": is_correct
                })
            full_script = "\n\n".join([f"Speaker {s.get('speaker_id')}: {s.get('audio_text', '')}" for s in speakers])

        elif part == 4:
            questions = content.get("questions", [])
            for q in questions:
                n_str = str(q.get("number", 1))
                user_val = request.answers.get(n_str, "").strip().upper()
                correct_val = q.get("answer", "").strip().upper()

                is_correct = (
                    user_val == correct_val or
                    correct_val.startswith(user_val)
                )
                if is_correct:
                    score += 1
                else:
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise="listening_part4",
                        error_category="listening_comprehension",
                        error_type="exercise",
                        user_input=user_val,
                        correct_answer=correct_val,
                        explanation=None,
                        exercise_data={
                            "part": 4,
                            "failed_item": n_str,
                            "full_content": content
                        }
                    ))
                results.append({
                    "item_id": n_str,
                    "question": q.get("question"),
                    "user_answer": user_val,
                    "correct_answer": correct_val,
                    "is_correct": is_correct,
                    "explanation": q.get("explanation")
                })

        # Save any marked difficult words
        if request.difficult_words:
            for w in request.difficult_words:
                clean = w.strip().lower()
                if clean:
                    db.add(ErrorLog(
                        user_id=user_id,
                        source_exercise=f"listening_part{part}",
                        error_category="auditory_difficulty",
                        error_type="word",
                        word_name=clean,
                        user_input=clean,
                        correct_answer=clean,
                        explanation=None
                    ))

        total = len(results)
        if request.exercise_id:
            WordStatsRepository(db).record_exercise_attempt(
                user_id=user_id,
                exercise_type=f"listening_part{part}",
                exercise_key=str(request.exercise_id),
                is_correct=(total > 0 and (score / total) >= 0.7),
                commit=False,
            )

        db.commit()
        pct = round((score / total) * 100, 1) if total > 0 else 0.0

        return SubmitListeningResponse(
            score=score,
            total=total,
            percentage=pct,
            results=results,
            script=full_script
        )

    def mark_difficult_words(self, db: Session, user_id: str, words: List[str], source: str = "listening") -> Dict[str, Any]:
        count = 0
        for w in words:
            clean = w.strip().lower()
            if clean:
                db.add(ErrorLog(
                    user_id=user_id,
                    source_exercise=source,
                    error_category="auditory_difficulty",
                    error_type="word",
                    word_name=clean,
                    user_input=clean,
                    correct_answer=clean,
                    explanation=None
                ))
                count += 1
        db.commit()
        return {"status": "success", "saved_count": count}

