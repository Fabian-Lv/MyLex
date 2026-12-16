import json
import os
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.repositories.word_stats_repository import WordStatsRepository
from app.models.word_stats import GrammarTrap, UserTrapStats, ErrorLog
from app.models.vocabulary import Word
from app.schemas.word_stats import (
    WordStatsUpdate,
    BulkStatsUpdate,
    TrapStatsUpdate,
    BulkTrapStatsUpdate,
    PrioritizedSelectionResponse,
    PrioritizedWordResponse,
    PrioritizedTrapResponse,
    GrammarTrapCreate,
    GrammarTrapResponse,
    WordStatsResponse,
    TrapStatsResponse,
    TrapWithUserStatsResponse,
    RecoveryDataResponse,
    ErrorLogResponse,
    TrapsSummaryResponse
)
from app.core.config import settings
from app.core.exceptions import ResourceNotFoundError, ValidationError


class WordStatsService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = WordStatsRepository(db)

    def record_word_result(self, user_id: str, payload: WordStatsUpdate) -> WordStatsResponse:
        """
        Record a single word test result, update cumulative counters,
        and log an error event if incorrect.
        """
        stats = self.repo.upsert_word_stats(
            user_id=user_id,
            word_id=payload.word_id,
            is_correct=payload.is_correct
        )

        if not payload.is_correct:
            w_obj = self.repo.db.query(Word).filter(Word.id == payload.word_id).first() if payload.word_id else None
            w_name = w_obj.name if w_obj else None
            self.repo.create_error_log(
                user_id=user_id,
                word_id=payload.word_id,
                source_exercise=payload.source_exercise,
                error_category=payload.error_category or "general",
                error_type="word",
                word_name=w_name or payload.correct_answer or payload.user_input,
                user_input=payload.user_input,
                correct_answer=payload.correct_answer,
                explanation=None
            )

        self.db.commit()
        return WordStatsResponse(
            id=stats.id,
            user_id=stats.user_id,
            word_id=stats.word_id,
            times_tested=stats.times_tested,
            times_failed=stats.times_failed,
            error_rate=stats.error_rate,
            consecutive_correct=stats.consecutive_correct,
            last_practiced_at=stats.last_practiced_at,
            word_name=stats.word.name if stats.word else None
        )

    def record_bulk_word_results(self, user_id: str, payload: BulkStatsUpdate) -> Dict[str, Any]:
        """
        Record results for multiple words in batch (e.g. at the end of a Writing correction).
        """
        for item in payload.items:
            self.repo.upsert_word_stats(
                user_id=user_id,
                word_id=item.word_id,
                is_correct=item.is_correct
            )
            if not item.is_correct:
                w_obj = self.repo.db.query(Word).filter(Word.id == item.word_id).first() if item.word_id else None
                w_name = w_obj.name if w_obj else None
                self.repo.create_error_log(
                    user_id=user_id,
                    word_id=item.word_id,
                    source_exercise=item.source_exercise,
                    error_category=item.error_category or "general",
                    error_type="word",
                    word_name=w_name or item.correct_answer or item.user_input,
                    user_input=item.user_input,
                    correct_answer=item.correct_answer,
                    explanation=None
                )

        self.db.commit()
        return {"status": True, "processed_items": len(payload.items)}

    def record_trap_result(self, user_id: str, payload: TrapStatsUpdate) -> TrapStatsResponse:
        """
        Record a result for a shared grammar trap.
        """
        stats = self.repo.upsert_trap_stats(
            user_id=user_id,
            trap_id=payload.trap_id,
            is_correct=payload.is_correct
        )

        if not payload.is_correct:
            trap = self.repo.get_trap_by_id(payload.trap_id)
            trap_data = (
                {
                    "trap_id": trap.id,
                    "trap_prompt": trap.trap_prompt,
                    "level": trap.level,
                    "category": trap.category,
                    "correct_answer": trap.correct_answer,
                    "common_mistakes": trap.common_mistakes or [],
                }
                if trap
                else None
            )
            self.repo.create_error_log(
                user_id=user_id,
                trap_id=payload.trap_id,
                source_exercise=payload.source_exercise,
                error_category=payload.error_category or (trap.category if trap else "use_of_english"),
                error_type="trap",
                word_name=trap.trap_prompt if trap else None,
                user_input=payload.user_input,
                correct_answer=payload.correct_answer,
                explanation=None,
                exercise_data=trap_data,
            )

        self.db.commit()
        return TrapStatsResponse(
            id=stats.id,
            user_id=stats.user_id,
            trap_id=stats.trap_id,
            times_tested=stats.times_tested,
            times_failed=stats.times_failed,
            error_rate=stats.error_rate,
            consecutive_correct=stats.consecutive_correct,
            last_practiced_at=stats.last_practiced_at
        )

    def get_selection_for_exercise(
        self,
        user_id: str,
        list_ids: List[int],
        total_words: int = 8,
        include_traps: bool = True,
        level: str = "B1",
        trap_count: int = 2
    ) -> PrioritizedSelectionResponse:
        """
        Core service method: fetches vocabulary words prioritized via the 40/30/30
        spaced repetition algorithm, supplemented by prioritized grammar traps.
        """
        if not list_ids:
            raise ValidationError("Debe proporcionar al menos una lista de vocabulario.")

        # 1. Fetch prioritized words (40% unused, 30% not recent, 30% high error)
        selected_words_data, distribution = self.repo.get_prioritized_words(
            user_id=user_id,
            list_ids=list_ids,
            total_count=total_words
        )

        # 2. Fetch traps if requested
        selected_traps_data = []
        if include_traps:
            selected_traps_data = self.repo.get_prioritized_traps(
                user_id=user_id,
                level=level,
                count=trap_count
            )

        words_response = [PrioritizedWordResponse(**w) for w in selected_words_data]
        traps_response = [PrioritizedTrapResponse(**t) for t in selected_traps_data]

        return PrioritizedSelectionResponse(
            words=words_response,
            traps=traps_response,
            total_words=len(words_response),
            total_traps=len(traps_response),
            distribution=distribution
        )

    def get_user_word_stats(self, user_id: str, list_id: Optional[int] = None) -> List[WordStatsResponse]:
        """
        Get stats for words, optionally filtered by list.
        """
        if list_id:
            stats_list = self.repo.get_word_stats_for_list(user_id, list_id)
        else:
            stats_list = self.repo.get_all_word_stats(user_id)

        return [
            WordStatsResponse(
                id=s.id,
                user_id=s.user_id,
                word_id=s.word_id,
                times_tested=s.times_tested,
                times_failed=s.times_failed,
                error_rate=s.error_rate,
                consecutive_correct=s.consecutive_correct,
                last_practiced_at=s.last_practiced_at,
                word_name=s.word.name if s.word else None
            )
            for s in stats_list
        ]

    def get_user_error_logs(self, user_id: str, source_exercise: Optional[str] = None, limit: int = 50) -> List[ErrorLogResponse]:
        logs = self.repo.get_error_logs(user_id=user_id, source_exercise=source_exercise, limit=limit)
        return [ErrorLogResponse.model_validate(log) for log in logs]

    def seed_initial_traps_if_empty(self, traps_data: List[dict]) -> int:
        """Helper to seed initial curated traps if the table has no entries."""
        existing = self.repo.get_traps_by_level("B1")
        if len(existing) > 0:
            return 0
        return self.repo.bulk_create_traps(traps_data)

    def _load_initial_traps_from_dir(self) -> List[dict]:
        """Load curated grammar traps from data/initial_grammar_traps/*.json (or legacy file)."""
        from app.core.paths import APP_DIR
        base_dir = APP_DIR
        traps_dir = os.path.join(base_dir, "data", "initial_grammar_traps")
        traps_data: List[dict] = []

        if os.path.isdir(traps_dir):
            for filename in sorted(os.listdir(traps_dir)):
                if not filename.endswith(".json"):
                    continue
                filepath = os.path.join(traps_dir, filename)
                try:
                    with open(filepath, "r", encoding="utf-8") as f:
                        items = json.load(f)
                    if isinstance(items, list):
                        traps_data.extend(items)
                except Exception:
                    continue
            return traps_data

        traps_file = os.path.join(base_dir, "data", "initial_grammar_traps.json")
        if os.path.exists(traps_file):
            with open(traps_file, "r", encoding="utf-8") as f:
                return json.load(f)
        return []

    def seed_missing_traps(self) -> int:
        """Ensure all traps from initial_grammar_traps folder are present and up-to-date in DB."""
        try:
            traps_data = self._load_initial_traps_from_dir()
            if not traps_data:
                return 0
            existing_traps = {t.trap_prompt: t for t in self.db.query(GrammarTrap).all()}
            new_traps = []
            updated = False
            for t in traps_data:
                prompt = t["trap_prompt"]
                if prompt not in existing_traps:
                    new_traps.append(t)
                else:
                    existing = existing_traps[prompt]
                    if (
                        existing.explanation != t.get("explanation")
                        or existing.correct_answer != t.get("correct_answer")
                        or existing.common_mistakes != t.get("common_mistakes")
                    ):
                        existing.explanation = t.get("explanation")
                        existing.correct_answer = t.get("correct_answer")
                        existing.common_mistakes = t.get("common_mistakes")
                        updated = True

            if new_traps:
                self.repo.bulk_create_traps(new_traps)
            if new_traps or updated:
                self.db.commit()
            return len(new_traps)
        except Exception as e:
            print("Error syncing traps:", e)
        return 0

    def get_all_traps_with_user_stats(
        self,
        user_id: str,
        category: Optional[str] = None,
        level: Optional[str] = None,
        order_by_difficulty: bool = True
    ) -> List[TrapWithUserStatsResponse]:
        """
        Retrieve all traps alongside user test statistics, ordered from easy to difficult.
        """
        if settings.ENVIRONMENT != "production":
            self.seed_missing_traps()

        query = (
            self.db.query(GrammarTrap, UserTrapStats)
            .outerjoin(
                UserTrapStats,
                and_(
                    UserTrapStats.trap_id == GrammarTrap.id,
                    UserTrapStats.user_id == user_id
                )
            )
        )

        if category and category != "all":
            query = query.filter(GrammarTrap.category == category)
        if level and level != "all":
            query = query.filter(GrammarTrap.level == level)

        rows = query.all()
        level_weight = {"A1": 1, "A2": 2, "B1": 3, "B2": 4, "C1": 5, "C2": 6}

        results = []
        for trap, stats in rows:
            times_tested = stats.times_tested if stats else 0
            times_failed = stats.times_failed if stats else 0
            error_rate = stats.error_rate if stats else 0.0
            consecutive = stats.consecutive_correct if stats else 0
            last_practiced = stats.last_practiced_at if stats else None
            is_mastered = consecutive >= 2

            results.append(
                TrapWithUserStatsResponse(
                    id=trap.id,
                    category=trap.category,
                    level=trap.level,
                    language=trap.language,
                    trap_prompt=trap.trap_prompt,
                    correct_answer=trap.correct_answer,
                    common_mistakes=trap.common_mistakes or [],
                    explanation=trap.explanation,
                    base_form=trap.base_form,
                    target_form=trap.target_form,
                    transformation_type=trap.transformation_type,
                    times_tested=times_tested,
                    times_failed=times_failed,
                    error_rate=error_rate,
                    consecutive_correct=consecutive,
                    last_practiced_at=last_practiced,
                    is_mastered=is_mastered
                )
            )

        if order_by_difficulty:
            results.sort(key=lambda t: (level_weight.get(t.level, 99), t.id))

        return results

    def get_traps_summary(self, user_id: str) -> TrapsSummaryResponse:
        """
        Return overview statistics for the traps question bank without dumping all questions.
        """
        traps = self.get_all_traps_with_user_stats(user_id=user_id, order_by_difficulty=False)
        total = len(traps)
        tested = sum(1 for t in traps if t.times_tested > 0)
        mastered = sum(1 for t in traps if t.is_mastered)
        failed_traps_count = sum(1 for t in traps if t.times_failed > 0)
        failed_total = sum(t.times_failed for t in traps)
        tested_total = sum(t.times_tested for t in traps)
        accuracy = round(((tested_total - failed_total) / tested_total) * 100) if tested_total > 0 else 0
        return TrapsSummaryResponse(
            total=total,
            tested=tested,
            mastered=mastered,
            failed_total=failed_total,
            tested_total=tested_total,
            failed_traps_count=failed_traps_count,
            accuracy=accuracy,
        )

    def get_adaptive_traps_session(
        self,
        user_id: str,
        category: Optional[str] = None,
        level: Optional[str] = None,
        mode: str = "adaptive",
        limit: int = 10,
    ) -> List[TrapWithUserStatsResponse]:
        """
        Return a targeted batch of traps chosen by the 40/30/30 adaptive algorithm.
        """
        self.seed_missing_traps()
        rows = self.repo.get_adaptive_traps_session(
            user_id=user_id,
            level=level,
            category=category,
            mode=mode,
            limit=limit,
        )
        return [TrapWithUserStatsResponse(**r) for r in rows]

    def log_user_word_lookup(self, user_id: str, word: str, source: str) -> Dict[str, Any]:
        """
        Store a word looked up by the user (in dictionary, pronunciation, or writing)
        so it can be targeted by AI exercise generators.
        """
        clean = word.strip().lower()
        if not clean:
            return {"status": False, "message": "Empty word"}
        self.repo.create_error_log(
            user_id=user_id,
            source_exercise=source,
            error_category=f"{source}_lookup",
            error_type="word",
            word_name=clean,
            user_input=clean,
            correct_answer=clean,
            explanation=None
        )
        self.db.commit()
        return {"status": True, "logged_word": clean, "source": source}

    def get_recovery_data(
        self,
        user_id: str,
        source_exercise: Optional[str] = None,
        mode: str = "auto",
        limit: int = 20
    ) -> RecoveryDataResponse:
        """
        Smart error recovery:
        - If mode == 'ai': returns prioritized list of failed/searched words.
        - If same menu has failed exercises: returns the full exercises.
        """
        if mode == "ai":
            words = self.repo.get_error_words_for_user(user_id=user_id, limit=limit)
            return RecoveryDataResponse(
                mode="ai",
                source_exercise=source_exercise,
                words=words,
                exercises=[],
                total_found=len(words)
            )

        if source_exercise:
            exercises = self.repo.get_failed_exercises_for_menu(
                user_id=user_id,
                source_exercise=source_exercise,
                limit=limit
            )
            if exercises:
                return RecoveryDataResponse(
                    mode="same_menu",
                    source_exercise=source_exercise,
                    words=[],
                    exercises=exercises,
                    total_found=len(exercises)
                )

        # Fallback to word recovery
        words = self.repo.get_error_words_for_user(user_id=user_id, limit=limit)
        return RecoveryDataResponse(
            mode="ai",
            source_exercise=source_exercise,
            words=words,
            exercises=[],
            total_found=len(words)
        )

    def get_errors_analytics(self, user_id: str) -> dict:
        """Aggregate all grammar & Cambridge exam errors and classify them as new, repeated, improving, or overcome."""
        from app.models.exam import UserTopicProgress

        logs = self.repo.get_user_error_logs(user_id, source_exercise=None, limit=500)
        trap_stats_map = {
            s.trap_id: s
            for s in self.db.query(UserTrapStats).filter(UserTrapStats.user_id == user_id).all()
        }
        topic_prog_map = {
            p.topic_slug: p
            for p in self.db.query(UserTopicProgress).filter(UserTopicProgress.user_id == user_id).all()
        }

        grammar_sources = {"grammar_roadmap", "grammar_practice", "grammar_traps", "use_of_english", "writing_translation"}
        cambridge_prefixes = ("exam_", "reading", "listening", "writing_fce", "speaking")

        grouped: dict = {}
        for log in logs:
            src = (log.source_exercise or "").lower()
            if src in grammar_sources or "grammar" in src:
                group = "grammar"
            elif src.startswith(cambridge_prefixes) or "exam" in src or "fce" in src:
                group = "cambridge"
            else:
                continue

            ex_data = log.exercise_data if isinstance(log.exercise_data, dict) else {}
            item_id = ex_data.get("question_id") or ex_data.get("exercise_id") or log.trap_id or log.word_name or log.id
            key = f"{group}:{src}:{item_id}"

            if key not in grouped:
                grouped[key] = {
                    "key": key,
                    "group": group,
                    "source_exercise": log.source_exercise,
                    "category": log.error_category,
                    "prompt": log.word_name or ex_data.get("stem") or ex_data.get("context_sentence") or f"Exercise #{log.id}",
                    "last_user_input": log.user_input or "",
                    "correct_answer": log.correct_answer or "",
                    "occurrences": 0,
                    "trap_id": log.trap_id,
                    "last_seen": log.created_at.isoformat() if log.created_at else None,
                }
            grouped[key]["occurrences"] += 1

        items = []
        summary = {"total": 0, "new": 0, "repeated": 0, "improving": 0, "overcome": 0}

        for entry in grouped.values():
            status = "new"
            trap_id = entry.pop("trap_id", None)

            if trap_id and trap_id in trap_stats_map:
                ts = trap_stats_map[trap_id]
                if ts.consecutive_correct >= 3:
                    status = "overcome"
                elif ts.consecutive_correct >= 1:
                    status = "improving"
                elif entry["occurrences"] >= 2 or ts.times_failed >= 2:
                    status = "repeated"
                else:
                    status = "new"
            elif entry["source_exercise"] == "grammar_roadmap" and entry["category"] in topic_prog_map:
                tp = topic_prog_map[entry["category"]]
                if tp.status == "mastered":
                    status = "overcome"
                elif tp.mastery_score >= 0.5 and entry["occurrences"] == 1:
                    status = "improving"
                elif entry["occurrences"] >= 2:
                    status = "repeated"
                else:
                    status = "new"
            else:
                if entry["occurrences"] >= 2:
                    status = "repeated"
                else:
                    status = "new"

            entry["status"] = status
            summary["total"] += 1
            summary[status] += 1
            items.append(entry)

        return {"summary": summary, "items": items}

