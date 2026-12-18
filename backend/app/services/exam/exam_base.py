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
from app.services.core.storage_service import storage_service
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


class ExamBaseService:
    def __init__(self):
        self.ai = AIService()
        from app.core.paths import APP_DIR
        base_dir = APP_DIR
        self.exam_data_dir = os.path.join(base_dir, "data", "exam_exercises")
        self.audio_dir = os.path.join(base_dir, "data", "exam_audio")
        if settings.ENVIRONMENT != "production":
            os.makedirs(self.audio_dir, exist_ok=True)
            for p in range(1, 5):
                os.makedirs(os.path.join(self.audio_dir, "en", f"listening_part{p}"), exist_ok=True)
        self._listening_content_cache: Dict[int, Dict[str, Any]] = {}

    def _get_part_audio_dir(
        self,
        part: Optional[int] = None,
        exercise_key: Optional[str] = None,
        language: str = "en",
    ) -> str:
        lang = (language or "en").strip().lower()
        base_dir = os.path.join(self.audio_dir, lang)
        if part in (1, 2, 3, 4):
            base_dir = os.path.join(base_dir, f"listening_part{part}")
        if exercise_key:
            base_dir = os.path.join(base_dir, exercise_key)
        if settings.ENVIRONMENT != "production":
            os.makedirs(base_dir, exist_ok=True)
        return base_dir

    def _resolve_audio_url(
        self,
        exercise_key: str,
        item_key: str = "master",
        part: Optional[int] = None,
        language: str = "en",
    ) -> Optional[str]:
        lang = (language or "en").strip().lower()
        sub_filename = f"{item_key}.mp3"
        legacy_filename = f"{exercise_key}_{item_key}.mp3"
        candidates: List[tuple[str, str]] = []
        if part in (1, 2, 3, 4):
            part_folder = f"listening_part{part}"
            candidates.append((
                f"exam_audio/{lang}/{part_folder}/{exercise_key}/{sub_filename}",
                os.path.join(self.audio_dir, lang, part_folder, exercise_key, sub_filename),
            ))
            candidates.append((
                f"exam_audio/{lang}/{part_folder}/{legacy_filename}",
                os.path.join(self.audio_dir, lang, part_folder, legacy_filename),
            ))
        candidates.append((
            f"exam_audio/{lang}/{exercise_key}/{sub_filename}",
            os.path.join(self.audio_dir, lang, exercise_key, sub_filename),
        ))
        candidates.append((
            f"exam_audio/{lang}/{legacy_filename}",
            os.path.join(self.audio_dir, lang, legacy_filename),
        ))

        for key, local_path in candidates:
            if storage_service.exists(key, local_path=local_path):
                return storage_service.get_url(key)
        return None

    def _save_ai_exercise_to_json(self, section: str, content: Dict[str, Any]) -> None:
        filepath = os.path.join(self.exam_data_dir, f"{section}.json")
        max_limit = get_exam_part_max_limit(section)
        append_items_to_json_bank(filepath, [content], max_items=max_limit)

    def _load_exam_json(self, section_key: str) -> List[Dict[str, Any]]:
        filepath = os.path.join(self.exam_data_dir, f"{section_key}.json")
        if not os.path.exists(filepath):
            return []
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, list):
                return data
            if isinstance(data, dict):
                return [data]
        except Exception as e:
            logger.error(f"Error loading exam JSON {filepath}: {e}")
        return []

    def _ensure_section_seeded(self, db: Session, section_key: str) -> None:
        if settings.ENVIRONMENT == "production":
            return
        existing_count = db.query(ExamExercise).filter(ExamExercise.section == section_key).count()
        if existing_count > 0:
            return
        items = self._load_exam_json(section_key)
        if not items:
            return
        try:
            for item in items:
                db.add(ExamExercise(section=section_key, content=item, level="B2"))
            db.commit()
        except Exception as e:
            db.rollback()
            logger.error(f"Error seeding exam section {section_key}: {e}")

