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

FEMALE_TTS_VOICES = ("nova", "shimmer", "alloy")
MALE_TTS_VOICES = ("fable", "echo", "onyx")
ALL_TTS_VOICES = FEMALE_TTS_VOICES + MALE_TTS_VOICES


def _pick_speaking_voice(voice_gender: Optional[str]) -> str:
    g = (voice_gender or "").strip().lower()
    if g == "female":
        return random.choice(FEMALE_TTS_VOICES)
    if g == "male":
        return random.choice(MALE_TTS_VOICES)
    return random.choice(ALL_TTS_VOICES)


class SpeakingExamMixin:
    async def get_speaking_prompt(
        self, db: Session, user_id: str, part: int = 1, language: str = "en"
    ) -> SpeakingExerciseResponse:
        section_key = f"speaking_part{part}"
        self._ensure_section_seeded(db, section_key)
        db_rows = db.query(ExamExercise).filter(ExamExercise.section == section_key).all()
        items = [row.content for row in db_rows if isinstance(row.content, dict)]
        if not items and settings.ENVIRONMENT != "production":
            items = self._load_exam_json(section_key)
        if not items:
            raise HTTPException(status_code=404, detail=f"No speaking exercises found for {section_key}")

        stats_repo = WordStatsRepository(db)
        history_map = stats_repo.get_exercise_history_map(user_id, section_key)
        chosen = stats_repo.select_adaptive_items(
            items=items,
            key_fn=lambda it: str(it.get("id") or it.get("prompt") or ""),
            history_map=history_map,
            limit=1,
        )
        selected = chosen[0] if chosen else random.choice(items)

        ex_id = str(selected.get("id") or "")
        lang = (selected.get("language") or language or "en").strip().lower()
        partner_audio_url = selected.get("partner_audio_url") or (
            self._resolve_audio_url(f"speaking_{ex_id}", "intro", language=lang) if ex_id else None
        )
        voice = selected.get("voice")
        if part >= 3 and (not voice or str(voice).lower() not in ALL_TTS_VOICES):
            voice = _pick_speaking_voice(selected.get("voice_gender"))

        return SpeakingExerciseResponse(
            exercise_id=ex_id,
            part=part,
            prompt=selected.get("prompt", ""),
            image1_url=selected.get("image1_url"),
            image2_url=selected.get("image2_url"),
            options=selected.get("options"),
            discussion_q=selected.get("discussion_q"),
            decision_question=selected.get("decision_question"),
            voice_gender=selected.get("voice_gender"),
            voice=str(voice).lower() if voice else None,
            partner_audio_url=partner_audio_url,
        )

    async def analyze_speaking(
        self, db: Session, user_id: str, request: AnalyzeSpeakingRequest
    ) -> SpeakingAnalysisResponse:
        from app.graph.exam_evaluation_graph import (
            ExamEvaluationState,
            build_exam_evaluation_graph,
        )

        system_prompt, user_prompt = get_speaking_analysis_prompts(
            part=request.part,
            prompt=request.prompt,
            transcription=request.transcription,
        )
        graph = build_exam_evaluation_graph(self.ai)
        initial_state: ExamEvaluationState = {
            "mode": "speaking",
            "system_prompt": system_prompt,
            "user_prompt": user_prompt,
            "text": request.transcription,
            "target_words": [],
            "part": request.part,
            "format_type": None,
            "exercise_prompt": request.prompt,
            "word_count": 0,
            "word_count_valid": False,
            "used_target_words": [],
            "missed_target_words": [],
            "attempt": 0,
            "max_attempts": 2,
            "raw_json": "",
            "parsed_data": {},
            "evaluation_valid": False,
            "validation_error": None,
            "scores": {},
            "total_score": 0,
            "passed": False,
            "error_entries": [],
        }
        result_state = await graph.ainvoke(initial_state)
        data = result_state["parsed_data"]

        for entry in result_state["error_entries"]:
            db.add(ErrorLog(user_id=user_id, **entry))

        if request.exercise_id:
            WordStatsRepository(db).record_exercise_attempt(
                user_id=user_id,
                exercise_type=f"speaking_part{request.part}",
                exercise_key=str(request.exercise_id),
                is_correct=result_state["passed"],
                commit=False,
            )

        db.commit()

        p_tips = [
            PronunciationTip(
                word=pt["word"],
                user_spoken=pt.get("user_spoken", ""),
                spanish_phonetic=pt.get("spanish_phonetic", ""),
                feedback=pt.get("feedback", "")
            ) for pt in data.get("pronunciation_tips", [])
        ]

        return SpeakingAnalysisResponse(
            part=request.part,
            transcription=request.transcription,
            grammar_feedback=data.get("grammar_feedback", []),
            pronunciation_tips=p_tips,
            vocabulary_and_fluency=data.get("vocabulary_and_fluency", ""),
            score_estimate=data.get("score_estimate", 3),
            what_to_say_if_blocked=data.get("what_to_say_if_blocked", [])
        )

    async def get_partner_turn(
        self, db: Session, user_id: str, request: PartnerTurnRequest
    ) -> PartnerTurnResponse:
        stats_repo = WordStatsRepository(db)
        error_words = stats_repo.get_error_words_for_skill(user_id=user_id, skill="speaking", limit=4)

        vocab_words: List[str] = []
        list_ids = [row[0] for row in db.query(VocabularyList.id).filter(VocabularyList.user_id == user_id).all()]
        if list_ids:
            prioritized, _ = stats_repo.get_prioritized_words(
                user_id=user_id,
                list_ids=list_ids,
                total_count=6,
            )
            vocab_words = [w["word_name"] for w in prioritized if w.get("word_name")]

        target_words = list(dict.fromkeys(error_words + vocab_words))[:5]

        history_str = "\n".join([f"{h.get('speaker', 'Partner')}: {h.get('text', '')}" for h in request.conversation_history])
        system_prompt, user_prompt = get_speaking_partner_turn_prompts(
            topic=request.topic,
            options=request.options,
            history_str=history_str,
            target_words=target_words,
            discussed_options=request.discussed_options,
            is_final_turn=request.is_final_turn,
        )
        raw_json = await self.ai._call_llm(user_prompt, system_prompt, json_format=True, temp=0.6)
        data = json.loads(raw_json)
        partner_text = str(data.get("partner_response", "")).strip().strip('"')

        # Normalize returned covered_options against exact option strings
        raw_covered = data.get("covered_options", [])
        canonical_map = {opt.strip().lower(): opt for opt in request.options}
        matched_covered: List[str] = []
        for item in raw_covered:
            if not isinstance(item, str):
                continue
            key = item.strip().lower()
            if key in canonical_map:
                matched_covered.append(canonical_map[key])
            else:
                for opt_lower, opt_orig in canonical_map.items():
                    if key in opt_lower or opt_lower in key:
                        matched_covered.append(opt_orig)
                        break

        return PartnerTurnResponse(
            partner_response=partner_text,
            covered_options=list(dict.fromkeys(matched_covered)),
        )

    async def generate_missing_speaking_audio(
        self,
        part: int,
        limit: Optional[int] = None,
        force: bool = False,
        language: str = "en",
    ) -> Dict[str, Any]:
        """
        Pre-generates MP3 intro audio for `discussion_q[0]` in speaking_part{part}.json
        (parts 3 & 4) using each exercise's configured AI `voice` (assigning one if missing).
        """
        if part not in (3, 4):
            raise HTTPException(
                status_code=400,
                detail="Speaking audio pre-generation is only supported for parts 3 and 4.",
            )

        section_key = f"speaking_part{part}"
        filepath = os.path.join(self.exam_data_dir, f"{section_key}.json")
        items = self._load_exam_json(section_key)
        if not items:
            return {"status": "empty", "section": section_key, "generated_files": []}

        from openai import AsyncOpenAI
        from app.core.api_key_manager import api_key_manager

        active_key = api_key_manager.get_active_key()
        client = AsyncOpenAI(api_key=active_key)

        generated_files: List[str] = []
        updated_json = False
        processed = 0

        for item in items:
            if limit is not None and processed >= limit:
                break
            ex_id = str(item.get("id") or "").strip()
            discussion_q = item.get("discussion_q") or []
            if not ex_id or not discussion_q or not str(discussion_q[0]).strip():
                continue

            voice = item.get("voice")
            if not voice or str(voice).lower() not in ALL_TTS_VOICES:
                voice = _pick_speaking_voice(item.get("voice_gender"))
                item["voice"] = voice
                updated_json = True
            else:
                voice = str(voice).lower()

            from app.services.core.storage_service import storage_service

            item_lang = (item.get("language") or language or "en").strip().lower()
            exercise_key = f"speaking_{ex_id}"
            storage_key = f"exam_audio/{item_lang}/{exercise_key}/intro.mp3"

            if force or not storage_service.exists(storage_key):
                text = str(discussion_q[0]).strip()[:4096]
                resp = await client.audio.speech.create(
                    model="tts-1",
                    voice=voice,
                    input=text,
                )
                url = storage_service.upload_bytes(storage_key, resp.content, content_type="audio/mpeg")
                generated_files.append(url)
                processed += 1
            else:
                url = storage_service.get_url(storage_key)

            if item.get("partner_audio_url") != url:
                item["partner_audio_url"] = url
                updated_json = True

        if updated_json and settings.ENVIRONMENT != "production":
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(items, f, indent=2, ensure_ascii=False)
                f.write("\n")

        return {
            "status": "success",
            "section": section_key,
            "generated_files": generated_files,
        }
