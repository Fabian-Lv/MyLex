import json
import logging
import os
import re
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func, and_

from app.services.core.ai_service import AIService
from app.services.vocabulary.word_stats_service import WordStatsService
from app.repositories.word_stats_repository import WordStatsRepository
from app.models.word_stats import WordStats, UserTrapStats, GrammarTrap, ErrorLog
from app.models.vocabulary import Word
from app.schemas.use_of_english_schema import (
    UseOfEnglishGenerateRequest,
    UseOfEnglishValidateRequest,
    UseOfEnglishValidateResponse,
    EvaluatedExerciseResult,
    AdvancedAnalyticsResponse,
    WordErrorStatItem,
    TrapErrorStatItem,
)
from app.schemas.grammar_practice_schema import ExerciseResponse
from app.schemas.word_stats import WordStatsUpdate, TrapStatsUpdate
from app.core.config import settings
from app.core.exceptions import ExternalServiceError
from app.services.core.json_bank_service import (
    append_items_to_json_bank,
    save_predefined_exercises_to_db,
    USE_OF_ENGLISH_JSON_MAX,
)

logger = logging.getLogger(__name__)


class UseOfEnglishService:
    def __init__(self, db: Session):
        self.db = db
        self.ai_service = AIService()
        self.stats_service = WordStatsService(db)
        self.stats_repo = WordStatsRepository(db)

    async def generate_personalized_exercises(
        self,
        user_id: str,
        request: UseOfEnglishGenerateRequest
    ) -> List[ExerciseResponse]:
        """
        Generates personalized Use of English exercises using:
        1. Top failed words or prioritized words from user's lists.
        2. Relevant grammar traps for the requested level and categories.
        3. OpenAI gpt-4o-mini to synthesize contextual exercises (transformations, collocations, cloze tests).
        """
        # Step 1: Gather prioritized items
        words_data = []
        if request.list_ids:
            selection = self.stats_service.get_selection_for_exercise(
                user_id=user_id,
                list_ids=request.list_ids,
                total_words=request.exercise_count,
                include_traps=True,
                level=request.level,
                trap_count=request.exercise_count
            )
            words_data = [{"id": w.word_id, "name": w.word_name, "meaning": w.meaning} for w in selection.words]
            traps_data = [
                {
                    "id": t.trap_id,
                    "category": t.category,
                    "prompt": t.trap_prompt,
                    "correct": t.correct_answer,
                    "mistakes": t.common_mistakes
                }
                for t in selection.traps
            ]
        else:
            # Fallback to general traps for this level
            traps = self.stats_repo.get_traps_by_level(request.level, request.language)
            traps_data = [
                {
                    "id": t.id,
                    "category": t.category,
                    "prompt": t.trap_prompt,
                    "correct": t.correct_answer,
                    "mistakes": t.common_mistakes
                }
                for t in traps[:request.exercise_count]
            ]

        from app.prompts.practice_prompts import get_use_of_english_prompts
        system_prompt, user_prompt = get_use_of_english_prompts(
            exercise_count=request.exercise_count,
            level=request.level,
            ai_language=request.ai_language,
            words_data=words_data,
            traps_data=traps_data,
            focus_categories=request.focus_categories,
        )

        try:
            from app.graph.exercise_generation_graph import (
                ExerciseGenerationState,
                build_exercise_generation_graph,
            )

            graph = build_exercise_generation_graph(self.ai_service)
            initial_state: ExerciseGenerationState = {
                "mode": "use_of_english",
                "system_prompt": system_prompt,
                "user_prompt": user_prompt,
                "temperature": 0.3,
                "expected_count": request.exercise_count,
                "target_word_names": [w["name"] for w in words_data if w.get("name")],
                "attempt": 0,
                "max_attempts": 2,
                "raw_response": "",
                "parsed_data": None,
                "validation_errors": [],
                "is_valid": False,
            }
            result_state = await graph.ainvoke(initial_state)
            data = result_state.get("parsed_data") or []
            if not isinstance(data, list) and isinstance(data, dict) and "exercises" in data:
                data = data["exercises"]
            if not isinstance(data, list):
                raise ValueError("Invalid exercises structure returned by generation graph.")

            exercises = []
            for item in data:
                exercises.append(ExerciseResponse(
                    id=item.get("id", f"uoe_{len(exercises)}"),
                    topic=item.get("topic", "use_of_english"),
                    dynamic=item.get("dynamic", "fill_in_blank"),
                    instruction=item.get("instruction", "Completa la oraciÃ³n:"),
                    word_name=item.get("word_name"),
                    context_sentence=item.get("context_sentence"),
                    sentence_parts=item.get("sentence_parts"),
                    options=item.get("options"),
                    expected_answer=item.get("expected_answer", ""),
                    validation_type=item.get("validation_type", "exact_match"),
                    explanation=item.get("explanation")
                ))

            if exercises:
                lang_key = getattr(request, "language", None) or "en"
                if settings.ENVIRONMENT == "production":
                    save_predefined_exercises_to_db(
                        db=self.db,
                        items=[ex.model_dump() for ex in exercises],
                        language=lang_key,
                        default_topic="use_of_english",
                        max_items=USE_OF_ENGLISH_JSON_MAX,
                    )
                else:
                    from app.core.paths import APP_DIR
                    base_dir = APP_DIR
                    predefined_dir = os.path.join(base_dir, "data", "predefined_exercises")
                    by_topic: Dict[str, List[Dict[str, Any]]] = {}
                    for ex in exercises:
                        t_slug = re.sub(r"[^a-zA-Z0-9_-]", "_", ex.topic or "use_of_english")
                        by_topic.setdefault(t_slug, []).append(ex.model_dump())
                    for t_slug, items_to_save in by_topic.items():
                        filepath = os.path.join(predefined_dir, f"{t_slug}.json")
                        append_items_to_json_bank(
                            filepath,
                            items_to_save,
                            max_items=USE_OF_ENGLISH_JSON_MAX,
                            lang_key=lang_key,
                        )

            return exercises
        except Exception as e:
            logger.error(f"Error generating Use of English exercises: {e}")
            raise ExternalServiceError(f"Error generando ejercicios de Use of English: {str(e)}")

    async def validate_answers_and_record_stats(
        self,
        user_id: str,
        request: UseOfEnglishValidateRequest
    ) -> UseOfEnglishValidateResponse:
        """
        Evaluates the user's answers to the Use of English exercises.
        Automatically updates WordStats and UserTrapStats.
        """
        results = []
        correct_count = 0

        for item in request.answers:
            clean_user = item.user_answer.strip().lower()
            clean_expected = item.target_answer.strip().lower()
            is_correct = (clean_user == clean_expected)

            if is_correct:
                correct_count += 1
                explanation = "Â¡Correcto!"
            else:
                explanation = f"La respuesta esperada era '{item.target_answer}'."

            # Update stats if tied to word
            if item.word_id:
                try:
                    self.stats_service.record_word_result(
                        user_id=user_id,
                        payload=WordStatsUpdate(
                            word_id=item.word_id,
                            is_correct=is_correct,
                            source_exercise="use_of_english",
                            error_category="use_of_english",
                            user_input=item.user_answer,
                            correct_answer=item.target_answer,
                            explanation=explanation if not is_correct else None
                        )
                    )
                except Exception as e:
                    logger.warning(f"Error updating word stats in Use of English: {e}")

            # Update stats if tied to trap
            if item.trap_id:
                try:
                    self.stats_service.record_trap_result(
                        user_id=user_id,
                        payload=TrapStatsUpdate(
                            trap_id=item.trap_id,
                            is_correct=is_correct,
                            source_exercise="use_of_english",
                            error_category="use_of_english",
                            user_input=item.user_answer,
                            correct_answer=item.target_answer,
                            explanation=explanation if not is_correct else None
                        )
                    )
                except Exception as e:
                    logger.warning(f"Error updating trap stats in Use of English: {e}")

            results.append(EvaluatedExerciseResult(
                exercise_id=item.exercise_id,
                word_id=item.word_id,
                trap_id=item.trap_id,
                is_correct=is_correct,
                user_answer=item.user_answer,
                expected_answer=item.target_answer,
                explanation=explanation,
                error_category="use_of_english" if not is_correct else None
            ))

        total = len(request.answers)
        score = int((correct_count / total * 100)) if total > 0 else 0

        return UseOfEnglishValidateResponse(
            status=True,
            score=score,
            correct_count=correct_count,
            total_count=total,
            results=results,
            stats_updated=True
        )

    def get_advanced_analytics(self, user_id: str) -> AdvancedAnalyticsResponse:
        """
        Aggregates deep analytics:
        - Words with highest error rate
        - Stale words due for review (last_practiced_at > 7 days ago)
        - Troublesome grammar traps
        - Recent mistakes log
        """
        all_stats = (
            self.db.query(WordStats, Word)
            .join(Word, Word.id == WordStats.word_id)
            .filter(WordStats.user_id == user_id)
            .all()
        )

        total_words = len(all_stats)
        total_mistakes = sum(s.times_failed for s, _ in all_stats)
        avg_error = (sum(s.error_rate for s, _ in all_stats) / total_words) if total_words > 0 else 0.0

        # Sort by error rate
        sorted_by_error = sorted(all_stats, key=lambda pair: pair[0].error_rate, reverse=True)
        top_failed = [
            WordErrorStatItem(
                word_id=w.id,
                word_name=w.name,
                meaning=w.meaning,
                times_tested=s.times_tested,
                times_failed=s.times_failed,
                error_rate=round(s.error_rate, 2),
                consecutive_correct=s.consecutive_correct,
                last_practiced_at=s.last_practiced_at
            )
            for s, w in sorted_by_error[:10] if s.times_failed > 0
        ]

        # Stale words
        due_review = [
            WordErrorStatItem(
                word_id=w.id,
                word_name=w.name,
                meaning=w.meaning,
                times_tested=s.times_tested,
                times_failed=s.times_failed,
                error_rate=round(s.error_rate, 2),
                consecutive_correct=s.consecutive_correct,
                last_practiced_at=s.last_practiced_at
            )
            for s, w in all_stats
            if s.last_practiced_at is None or (func.now() - s.last_practiced_at).days > 7
        ][:10]

        # Trap stats
        trap_stats = (
            self.db.query(UserTrapStats, GrammarTrap)
            .join(GrammarTrap, GrammarTrap.id == UserTrapStats.trap_id)
            .filter(UserTrapStats.user_id == user_id)
            .order_by(UserTrapStats.error_rate.desc())
            .limit(10)
            .all()
        )

        troublesome_traps = [
            TrapErrorStatItem(
                trap_id=t.id,
                category=t.category,
                level=t.level,
                trap_prompt=t.trap_prompt,
                correct_answer=t.correct_answer,
                times_tested=uts.times_tested,
                times_failed=uts.times_failed,
                error_rate=round(uts.error_rate, 2),
                last_practiced_at=uts.last_practiced_at
            )
            for uts, t in trap_stats if uts.times_failed > 0
        ]

        # Recent error logs
        logs = (
            self.db.query(ErrorLog)
            .filter(ErrorLog.user_id == user_id)
            .order_by(ErrorLog.created_at.desc())
            .limit(15)
            .all()
        )
        recent_errors = [
            {
                "id": l.id,
                "source": l.source_exercise,
                "category": l.error_category,
                "user_input": l.user_input,
                "correct_answer": l.correct_answer,
                "explanation": l.explanation,
                "created_at": str(l.created_at)
            }
            for l in logs
        ]

        return AdvancedAnalyticsResponse(
            total_words_tracked=total_words,
            total_mistakes_logged=total_mistakes,
            average_error_rate=round(avg_error, 2),
            top_failed_words=top_failed,
            words_due_for_review=due_review,
            troublesome_traps=troublesome_traps,
            recent_errors=recent_errors
        )

