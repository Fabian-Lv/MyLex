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


class WritingExamMixin:
    async def get_writing_fce_prompt(
        self, db: Session, user_id: str, part: int = 1, format_type: str = "essay"
    ) -> WritingFcePromptResponse:
        # Prioritize grammar (incl. theory), use of english/traps, spelling, and unreviewed vocabulary;
        # exclude pronunciation & listening errors, and recommend up to 10 targets.
        stats_repo = WordStatsRepository(db)
        error_words = stats_repo.get_error_words_for_skill(user_id=user_id, skill="writing", limit=10)
        unreviewed_vocab = stats_repo.get_user_vocab_words(
            user_id=user_id, limit=10, prioritize_unreviewed=True
        )
        trap_targets = stats_repo.get_trap_targets_for_user(user_id=user_id, level="B2", limit=4)

        candidate_words: List[str] = []
        seen = set()
        for w in error_words + unreviewed_vocab + trap_targets:
            key = w.strip().lower()
            if key and key not in seen:
                seen.add(key)
                candidate_words.append(w)

        target_words = (
            candidate_words[:min(10, len(candidate_words))]
            if candidate_words
            else ["remarkable", "furthermore", "essential"]
        )

        section_key = f"writing_part{part}"
        self._ensure_section_seeded(db, section_key)
        db_rows = db.query(ExamExercise).filter(ExamExercise.section == section_key).all()
        items = [row.content for row in db_rows if isinstance(row.content, dict)]
        if not items and settings.ENVIRONMENT != "production":
            items = self._load_exam_json(section_key)
        if not items:
            raise HTTPException(status_code=404, detail=f"No writing exercises found for {section_key}")

        if part == 2 and format_type:
            matching = [it for it in items if str(it.get("format_type", "")).lower() == format_type.lower()]
            if matching:
                items = matching

        history_map = stats_repo.get_exercise_history_map(user_id, section_key)
        chosen = stats_repo.select_adaptive_items(
            items=items,
            key_fn=lambda it: str(it.get("id") or it.get("title") or ""),
            history_map=history_map,
            limit=1,
        )
        selected = chosen[0] if chosen else random.choice(items)

        return WritingFcePromptResponse(
            exercise_id=str(selected.get("id") or ""),
            part=part,
            format_type=selected.get("format_type", "essay" if part == 1 else format_type),
            title=selected.get("title", f"Cambridge B2 Writing Part {part}"),
            topic_prompt=selected.get("topic_prompt", ""),
            required_points=selected.get("required_points", []),
            user_random_words=target_words,
        )

    async def evaluate_writing_fce(
        self, db: Session, user_id: str, request: SubmitWritingFceRequest
    ) -> WritingFceFeedbackResponse:
        from app.graph.exam_evaluation_graph import (
            ExamEvaluationState,
            build_exam_evaluation_graph,
        )

        system_prompt, user_prompt = get_writing_evaluation_prompts(
            prompt=request.prompt,
            format_type=request.format_type,
            text=request.text,
            target_words=request.target_words,
        )
        graph = build_exam_evaluation_graph(self.ai)
        initial_state: ExamEvaluationState = {
            "mode": "writing",
            "system_prompt": system_prompt,
            "user_prompt": user_prompt,
            "text": request.text,
            "target_words": request.target_words,
            "part": request.part,
            "format_type": request.format_type,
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
        used_target = result_state["used_target_words"]
        missed_target = result_state["missed_target_words"]
        word_count = result_state["word_count"]
        word_count_valid = result_state["word_count_valid"]
        scores = result_state["scores"]
        total = result_state["total_score"]

        for entry in result_state["error_entries"]:
            db.add(ErrorLog(user_id=user_id, **entry))

        # Using recommended words/errors/traps marks matching ErrorLogs as resolved
        # and increments WordStats / UserTrapStats / ErrorLog usage statistics in DB.
        if used_target:
            WordStatsRepository(db).mark_target_items_practiced(
                user_id=user_id,
                used_items=used_target,
                source_exercise="writing_fce",
            )

        if request.exercise_id:
            WordStatsRepository(db).record_exercise_attempt(
                user_id=user_id,
                exercise_type=f"writing_part{request.part}",
                exercise_key=str(request.exercise_id),
                is_correct=result_state["passed"],
                commit=False,
            )

        db.commit()

        return WritingFceFeedbackResponse(
            word_count=word_count,
            word_count_valid=word_count_valid,
            target_words_used=used_target,
            missed_target_words=missed_target,
            scores=scores,
            total_score=total,
            feedback_summary=data.get("feedback_summary", ""),
            corrected_text=data.get("corrected_text", ""),
            corrections=data.get("corrections", []),
            strengths=data.get("strengths", []),
            areas_for_improvement=data.get("areas_for_improvement", [])
        )

