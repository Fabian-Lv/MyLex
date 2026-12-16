import json
import logging
from typing import List, Dict, Any
from sqlalchemy.orm import Session

from app.services.core.ai_service import AIService
from app.services.vocabulary.word_stats_service import WordStatsService
from app.repositories.word_stats_repository import WordStatsRepository
from app.schemas.writing_ai_schema import (
    GenerateTranslationTextRequest,
    GenerateTranslationTextResponse,
    TargetWordPromptInfo,
    TargetTrapPromptInfo,
    StructuredWritingCorrectionRequest,
    StructuredWritingCorrectionResponse,
    WritingCorrectionError,
    DetectedWordUsage,
    DetectedTrapUsage,
)
from app.schemas.word_stats import WordStatsUpdate, TrapStatsUpdate
from app.core.exceptions import ValidationError, ExternalServiceError

logger = logging.getLogger(__name__)


class AdaptiveWritingService:
    def __init__(self, db: Session):
        self.db = db
        self.ai_service = AIService()
        self.stats_service = WordStatsService(db)
        self.stats_repo = WordStatsRepository(db)

    async def generate_text_for_translation(
        self,
        user_id: str,
        request: GenerateTranslationTextRequest
    ) -> GenerateTranslationTextResponse:
        """
        1. Selects vocabulary words prioritized via the 40/30/30 algorithm.
        2. Selects relevant grammar traps/use of english patterns for the level.
        3. Prompts the AI (OpenAI gpt-4o-mini) to produce a coherent, engaging natural paragraph
           in the source language (e.g. Spanish) that naturally requires translating the chosen
           vocabulary words and testing the grammar traps when translated into English.
        """
        # Step 1: Algorithmic selection (40% unused, 30% not recent, 30% high error)
        selection = self.stats_service.get_selection_for_exercise(
            user_id=user_id,
            list_ids=request.list_ids,
            total_words=request.word_count,
            include_traps=request.trap_count > 0,
            level=request.level,
            trap_count=request.trap_count
        )

        words_data = [
            {"word_id": w.word_id, "name": w.word_name, "priority_bucket": w.priority_bucket}
            for w in selection.words
        ]
        traps_data = [
            {
                "trap_id": t.trap_id,
                "category": t.category,
                "trap_prompt": t.trap_prompt,
                "correct_answer": t.correct_answer,
                "common_mistakes": t.common_mistakes,
                "explanation": t.explanation
            }
            for t in selection.traps
        ]

        # Step 2: Formulate AI prompt
        from app.prompts.practice_prompts import get_adaptive_writing_generation_prompts
        words_names = [w["name"] for w in words_data]
        traps_hints = [f"{t['category']}: {t['trap_prompt']} (target: '{t['correct_answer']}')" for t in traps_data]

        system_prompt, user_prompt = get_adaptive_writing_generation_prompts(
            source_language=request.source_language,
            target_language=request.target_language,
            ai_language=request.ai_language,
            level=request.level,
            topic=request.topic,
            words_names=words_names,
            traps_hints=traps_hints,
            trap_prompts=[t["trap_prompt"] for t in traps_data],
        )

        try:
            from app.graph.exercise_generation_graph import (
                ExerciseGenerationState,
                build_exercise_generation_graph,
            )

            graph = build_exercise_generation_graph(self.ai_service)
            initial_state: ExerciseGenerationState = {
                "mode": "adaptive_writing",
                "system_prompt": system_prompt,
                "user_prompt": user_prompt,
                "temperature": 0.4,
                "expected_count": 1,
                "target_word_names": words_names,
                "attempt": 0,
                "max_attempts": 2,
                "raw_response": "",
                "parsed_data": None,
                "validation_errors": [],
                "is_valid": False,
            }
            result_state = await graph.ainvoke(initial_state)
            data = result_state.get("parsed_data") or {}
            if not isinstance(data, dict):
                raise ValueError("Invalid JSON object returned by generation graph.")
        except Exception as e:
            logger.error(f"Error calling AI for translation generation: {e}")
            raise ExternalServiceError(f"No se pudo generar el texto con IA: {str(e)}")

        target_words_info = [TargetWordPromptInfo(**w) for w in words_data]
        target_traps_info = [
            TargetTrapPromptInfo(
                trap_id=t["trap_id"],
                category=t["category"],
                trap_prompt=t["trap_prompt"],
                correct_answer=t["correct_answer"]
            )
            for t in traps_data
        ]

        return GenerateTranslationTextResponse(
            text_to_translate=data.get("text_to_translate", ""),
            context_hint=data.get("context_hint"),
            target_words=target_words_info,
            target_traps=target_traps_info,
            reference_translation=data.get("reference_translation"),
            level=request.level,
            source_language=request.source_language,
            target_language=request.target_language
        )

    async def correct_translation_and_update_stats(
        self,
        user_id: str,
        request: StructuredWritingCorrectionRequest
    ) -> StructuredWritingCorrectionResponse:
        """
        1. Analyzes the student's translation with OpenAI gpt-4o-mini.
        2. Verifies whether target words and grammar traps were properly used/avoided.
        3. Returns structured JSON containing errors, feedback, and score.
        4. Automatically updates WordStats, UserTrapStats, and logs mistakes in ErrorLog.
        """
        from app.prompts.practice_prompts import get_adaptive_writing_evaluation_prompts
        target_words_json = json.dumps(request.target_words, ensure_ascii=False)
        target_traps_json = json.dumps(request.target_traps or [], ensure_ascii=False)

        system_prompt, user_prompt = get_adaptive_writing_evaluation_prompts(
            original_text=request.original_text,
            user_translation=request.user_translation,
            target_words_json=target_words_json,
            target_traps_json=target_traps_json,
            ai_language=request.ai_language,
        )

        try:
            raw_response = await self.ai_service._call_llm(
                prompt=user_prompt,
                system_prompt=system_prompt,
                json_format=True,
                temp=0.2
            )
            data = json.loads(raw_response)
        except Exception as e:
            logger.error(f"Error calling AI for translation correction: {e}")
            raise ExternalServiceError(f"No se pudo corregir la traducciÃ³n con IA: {str(e)}")

        # Step 3: Parse and execute automated statistics updates
        errors_list = [WritingCorrectionError(**e) for e in data.get("errors", [])]
        word_evals = [DetectedWordUsage(**w) for w in data.get("word_evaluations", [])]
        trap_evals = [DetectedTrapUsage(**t) for t in data.get("trap_evaluations", [])]

        # 3A. Update WordStats (unused words are not logged as errors; they simply do not add improvement)
        for we in word_evals:
            try:
                matching_err = next((err for err in errors_list if err.word_id == we.word_id), None)
                user_form_clean = (we.user_form or "").strip().lower()
                was_omitted = not we.used_correctly and not matching_err and user_form_clean in {
                    "", "(not used)", "not used", "none", "n/a", "omitted"
                }
                if was_omitted:
                    continue

                self.stats_service.record_word_result(
                    user_id=user_id,
                    payload=WordStatsUpdate(
                        word_id=we.word_id,
                        is_correct=we.used_correctly,
                        source_exercise="writing_translation",
                        error_category=matching_err.error_category if matching_err else None,
                        user_input=matching_err.user_input if matching_err else we.user_form,
                        correct_answer=we.target_term,
                        explanation=matching_err.explanation if matching_err else None
                    )
                )
            except Exception as e:
                logger.warning(f"Could not update stats for word {we.word_id}: {e}")

        # 3B. Update UserTrapStats
        for te in trap_evals:
            try:
                matching_err = next((err for err in errors_list if err.trap_id == te.trap_id), None)
                self.stats_service.record_trap_result(
                    user_id=user_id,
                    payload=TrapStatsUpdate(
                        trap_id=te.trap_id,
                        is_correct=te.passed,
                        source_exercise="writing_translation",
                        error_category=te.category,
                        user_input=te.user_mistake,
                        correct_answer=te.target_answer,
                        explanation=te.explanation
                    )
                )
            except Exception as e:
                logger.warning(f"Could not update stats for trap {te.trap_id}: {e}")

        # 3C. Mark any matching unresolved ErrorLogs as resolved when target words/traps were used correctly
        used_targets = [
            we.target_term for we in word_evals if we.used_correctly and we.target_term
        ] + [
            te.target_answer for te in trap_evals if te.passed and te.target_answer
        ]
        if used_targets:
            self.stats_repo.mark_target_items_practiced(
                user_id=user_id,
                used_items=used_targets,
                source_exercise="writing_translation",
            )
            self.db.commit()

        return StructuredWritingCorrectionResponse(
            status=True,
            score=data.get("score", 70),
            general_feedback=data.get("general_feedback", "Buen trabajo."),
            corrected_text=data.get("corrected_text", request.user_translation),
            all_targets_met=data.get("all_targets_met", False),
            errors=errors_list,
            word_evaluations=word_evals,
            trap_evaluations=trap_evals,
            stats_updated=True
        )

