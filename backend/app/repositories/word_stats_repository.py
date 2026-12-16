import math
import random
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Tuple

from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy import func, and_, or_

from app.models.word_stats import WordStats, GrammarTrap, UserTrapStats, ErrorLog, UserExerciseHistory
from app.models.vocabulary import Word, VocabularyList, list_word_association


# ─── Constants ───────────────────────────────────────────────────────

# Default distribution for the 40/30/30 algorithm
BUCKET_UNUSED = 0.40       # Words never tested
BUCKET_NOT_RECENT = 0.30   # Words not used recently (>7 days)
BUCKET_HIGH_ERROR = 0.30   # Words with highest error rate (used recently)

# Threshold in days to consider a word "not recently used"
NOT_RECENT_DAYS = 7


class WordStatsRepository:
    def __init__(self, db: Session):
        self.db = db

    # ─── WordStats CRUD ──────────────────────────────────────────────

    def upsert_word_stats(self, user_id: str, word_id: int, is_correct: bool) -> WordStats:
        """
        Update cumulative stats for a word. If the record doesn't exist, create it.
        Uses PostgreSQL's INSERT ... ON CONFLICT DO UPDATE for atomicity.
        """
        now = datetime.now(timezone.utc)

        # Try to get existing record first (for computing new values)
        existing = (
            self.db.query(WordStats)
            .filter(WordStats.user_id == user_id, WordStats.word_id == word_id)
            .first()
        )

        if existing:
            existing.times_tested += 1
            if not is_correct:
                existing.times_failed += 1
                existing.consecutive_correct = 0
            else:
                existing.consecutive_correct += 1
            existing.error_rate = existing.times_failed / existing.times_tested if existing.times_tested > 0 else 0.0
            existing.last_practiced_at = now
            self.db.flush()
            return existing
        else:
            new_stats = WordStats(
                user_id=user_id,
                word_id=word_id,
                times_tested=1,
                times_failed=0 if is_correct else 1,
                error_rate=0.0 if is_correct else 1.0,
                consecutive_correct=1 if is_correct else 0,
                last_practiced_at=now,
            )
            self.db.add(new_stats)
            self.db.flush()
            return new_stats

    def get_word_stats(self, user_id: str, word_id: int) -> Optional[WordStats]:
        return (
            self.db.query(WordStats)
            .filter(WordStats.user_id == user_id, WordStats.word_id == word_id)
            .first()
        )

    def get_all_word_stats(self, user_id: str) -> List[WordStats]:
        return (
            self.db.query(WordStats)
            .filter(WordStats.user_id == user_id)
            .order_by(WordStats.error_rate.desc())
            .all()
        )

    def get_word_stats_for_list(self, user_id: str, list_id: int) -> List[WordStats]:
        """Get stats for all words in a specific list."""
        return (
            self.db.query(WordStats)
            .join(Word, Word.id == WordStats.word_id)
            .join(list_word_association, list_word_association.c.word_id == Word.id)
            .filter(
                list_word_association.c.list_id == list_id,
                WordStats.user_id == user_id,
            )
            .all()
        )

    # ─── GrammarTrap CRUD ────────────────────────────────────────────

    def create_trap(self, **kwargs) -> GrammarTrap:
        trap = GrammarTrap(**kwargs)
        self.db.add(trap)
        self.db.flush()
        return trap

    def bulk_create_traps(self, traps_data: List[dict]) -> int:
        """Insert multiple grammar traps at once."""
        if not traps_data:
            return 0
        for data in traps_data:
            self.db.add(GrammarTrap(**data))
        self.db.flush()
        return len(traps_data)

    def get_traps_by_level(self, level: str, language: str = "en") -> List[GrammarTrap]:
        return (
            self.db.query(GrammarTrap)
            .filter(GrammarTrap.level == level, GrammarTrap.language == language)
            .all()
        )

    def get_traps_by_category(self, category: str, language: str = "en") -> List[GrammarTrap]:
        return (
            self.db.query(GrammarTrap)
            .filter(GrammarTrap.category == category, GrammarTrap.language == language)
            .all()
        )

    def get_trap_by_id(self, trap_id: int) -> Optional[GrammarTrap]:
        return self.db.query(GrammarTrap).filter(GrammarTrap.id == trap_id).first()

    # ─── UserTrapStats CRUD ──────────────────────────────────────────

    def upsert_trap_stats(self, user_id: str, trap_id: int, is_correct: bool) -> UserTrapStats:
        """Update cumulative stats for a grammar trap result."""
        now = datetime.now(timezone.utc)

        existing = (
            self.db.query(UserTrapStats)
            .filter(UserTrapStats.user_id == user_id, UserTrapStats.trap_id == trap_id)
            .first()
        )

        if existing:
            existing.times_tested += 1
            if not is_correct:
                existing.times_failed += 1
                existing.consecutive_correct = 0
            else:
                existing.consecutive_correct += 1
            existing.error_rate = existing.times_failed / existing.times_tested if existing.times_tested > 0 else 0.0
            existing.last_practiced_at = now
            self.db.flush()
            return existing
        else:
            new_stats = UserTrapStats(
                user_id=user_id,
                trap_id=trap_id,
                times_tested=1,
                times_failed=0 if is_correct else 1,
                error_rate=0.0 if is_correct else 1.0,
                consecutive_correct=1 if is_correct else 0,
                last_practiced_at=now,
            )
            self.db.add(new_stats)
            self.db.flush()
            return new_stats

    # ─── ErrorLog ────────────────────────────────────────────────────

    def create_error_log(self, user_id: str, **kwargs) -> ErrorLog:
        log = ErrorLog(user_id=user_id, **kwargs)
        self.db.add(log)
        self.db.flush()
        return log

    def get_error_logs(
        self,
        user_id: str,
        source_exercise: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> List[ErrorLog]:
        query = self.db.query(ErrorLog).filter(ErrorLog.user_id == user_id)
        if source_exercise:
            query = query.filter(ErrorLog.source_exercise == source_exercise)
        return query.order_by(ErrorLog.created_at.desc()).offset(offset).limit(limit).all()

    def get_most_failed_words(self, user_id: str, limit: int = 20) -> List[WordStats]:
        """Get words with the highest error rate, minimum 2 tests."""
        return (
            self.db.query(WordStats)
            .filter(
                WordStats.user_id == user_id,
                WordStats.times_tested >= 2,
            )
            .order_by(WordStats.error_rate.desc(), WordStats.times_failed.desc())
            .limit(limit)
            .all()
        )

    @staticmethod
    def _classify_error_log(log: ErrorLog) -> str:
        """Classify an ErrorLog into a skill-relevant bucket."""
        src = (log.source_exercise or "").strip().lower()
        cat = (log.error_category or "").strip().lower()

        if src.startswith("listening") or cat == "auditory_difficulty":
            return "listening"
        if "pronunciation" in src or "pronunciation" in cat:
            return "pronunciation"
        if "spelling" in cat:
            return "spelling"
        if (
            src in {"use_of_english", "grammar_traps"}
            or src.startswith(("reading_part1", "reading_part2", "reading_part3", "reading_part4"))
            or any(k in cat for k in ("use_of_english", "preposition", "transformation", "false_friend", "collocation"))
        ):
            return "use_of_english"
        if (
            src in {"grammar_roadmap", "grammar_practice", "writing_fce", "writing_translation"}
            or "grammar" in src
            or "grammar" in cat
        ):
            return "grammar"
        return "other"

    def get_error_words_for_skill(self, user_id: str, skill: str = "general", limit: int = 20) -> List[str]:
        """
        Retrieve unresolved error words/targets tailored to a specific exam skill:
        - 'listening': ONLY listening errors & marked difficult-to-hear words.
        - 'writing': grammar (incl. theory), use_of_english/traps, spelling, general words; NO listening/pronunciation.
        - 'reading': grammar theory, use_of_english/traps, spelling, general words; NO listening/pronunciation.
        - 'speaking': pronunciation, speaking/general grammar; NO listening/spelling.
        - 'general': all non-listening unresolved errors.
        """
        logs = (
            self.db.query(ErrorLog)
            .filter(
                ErrorLog.user_id == user_id,
                ErrorLog.is_resolved == False,
            )
            .order_by(ErrorLog.created_at.desc())
            .limit(max(limit * 5, 60))
            .all()
        )

        # Priority order of buckets per skill
        skill_priorities = {
            "listening": ["listening"],
            "writing": ["grammar", "use_of_english", "spelling", "other"],
            "reading": ["use_of_english", "grammar", "spelling", "other"],
            "speaking": ["pronunciation", "grammar", "use_of_english", "other"],
            "general": ["grammar", "use_of_english", "spelling", "pronunciation", "other"],
        }
        allowed_buckets = skill_priorities.get(skill, skill_priorities["general"])
        bucket_rank = {b: idx for idx, b in enumerate(allowed_buckets)}

        candidates: List[Tuple[int, int, str]] = []
        for idx, log in enumerate(logs):
            bucket = self._classify_error_log(log)
            if bucket not in bucket_rank:
                continue

            # For grammar/use_of_english/spelling, prefer the target/correct form; for listening/pronunciation, word_name
            if bucket in ("grammar", "use_of_english", "spelling"):
                raw = log.correct_answer or log.word_name or log.user_input
            else:
                raw = log.word_name or log.correct_answer or log.user_input

            if not raw:
                continue
            clean = raw.strip().lower()
            max_words = 4 if bucket in ("grammar", "use_of_english") else 3
            if len(clean) > 1 and len(clean.split()) <= max_words:
                candidates.append((bucket_rank[bucket], idx, clean))

        candidates.sort(key=lambda item: (item[0], item[1]))

        words_list: List[str] = []
        seen = set()
        for _, _, clean in candidates:
            if clean not in seen:
                seen.add(clean)
                words_list.append(clean)
                if len(words_list) >= limit:
                    break
        return words_list

    def get_error_words_for_user(self, user_id: str, limit: int = 20, skill: str = "general") -> List[str]:
        """
        Retrieves user error words tailored to `skill` (default 'general', which excludes listening-only errors).
        """
        return self.get_error_words_for_skill(user_id=user_id, skill=skill, limit=limit)

    def get_user_vocab_words(
        self, user_id: str, limit: int = 10, prioritize_unreviewed: bool = False
    ) -> List[str]:
        """
        Fetch user's saved vocabulary words/expressions, optionally prioritizing
        unreviewed or least-tested words first.
        """
        query = self.db.query(Word).filter(Word.user_id == user_id)
        if prioritize_unreviewed:
            query = (
                query.outerjoin(
                    WordStats,
                    and_(WordStats.word_id == Word.id, WordStats.user_id == user_id),
                )
                .order_by(
                    func.coalesce(WordStats.times_tested, 0).asc(),
                    WordStats.last_practiced_at.asc().nullsfirst(),
                    Word.created_at.desc(),
                )
            )
        else:
            query = query.order_by(Word.created_at.desc())

        rows = query.limit(limit * 2).all()
        result: List[str] = []
        seen = set()
        for w in rows:
            name = (w.name or "").strip()
            if name and name.lower() not in seen:
                seen.add(name.lower())
                result.append(name)
                if len(result) >= limit:
                    break
        return result

    def get_trap_targets_for_user(self, user_id: str, level: str = "B2", limit: int = 5) -> List[str]:
        """Fetch prioritized grammar/Use-of-English trap target answers for a user."""
        traps = self.get_prioritized_traps(user_id=user_id, level=level, count=limit)
        if not traps and level != "B1":
            traps = self.get_prioritized_traps(user_id=user_id, level="B1", count=limit)
        targets: List[str] = []
        seen = set()
        for t in traps:
            ans = (t.get("correct_answer") or t.get("target_form") or "").strip()
            if ans and ans.lower() not in seen:
                seen.add(ans.lower())
                targets.append(ans)
        return targets[:limit]

    def mark_target_items_practiced(
        self, user_id: str, used_items: List[str], source_exercise: str = "writing_fce"
    ) -> dict:
        """
        When recommended target words/errors/traps are actually used by the student:
        - Increment WordStats usage/mastery for matching vocabulary words.
        - Increment UserTrapStats usage/mastery for matching grammar traps.
        - Mark matching unresolved ErrorLogs as resolved and increment times_practiced.
        """
        used_lower = {u.strip().lower() for u in used_items if u and u.strip()}
        if not used_lower:
            return {"words": 0, "traps": 0, "error_logs": 0}

        now = datetime.now(timezone.utc)
        words_updated = 0
        traps_updated = 0
        logs_updated = 0

        user_words = self.db.query(Word).filter(Word.user_id == user_id).all()
        for w in user_words:
            if w.name and w.name.strip().lower() in used_lower:
                self.upsert_word_stats(user_id=user_id, word_id=w.id, is_correct=True)
                words_updated += 1

        all_traps = self.db.query(GrammarTrap).all()
        for t in all_traps:
            candidates = {
                c.strip().lower()
                for c in (t.correct_answer, t.target_form, t.trap_prompt)
                if c
            }
            if candidates & used_lower:
                self.upsert_trap_stats(user_id=user_id, trap_id=t.id, is_correct=True)
                traps_updated += 1

        unresolved_logs = (
            self.db.query(ErrorLog)
            .filter(ErrorLog.user_id == user_id, ErrorLog.is_resolved == False)
            .all()
        )
        for log in unresolved_logs:
            if self._classify_error_log(log) in ("listening", "pronunciation") and source_exercise.startswith("writing"):
                continue
            log_terms = {
                c.strip().lower()
                for c in (log.word_name, log.correct_answer)
                if c
            }
            if log_terms & used_lower:
                log.is_resolved = True
                log.times_practiced = (log.times_practiced or 0) + 1
                log.resolved_at = now
                logs_updated += 1

        self.db.flush()
        return {"words": words_updated, "traps": traps_updated, "error_logs": logs_updated}

    def get_failed_exercises_for_menu(self, user_id: str, source_exercise: str, limit: int = 20) -> List[dict]:
        """
        Retrieves the full exercise payloads for mistakes committed in a specific menu.
        """
        logs = (
            self.db.query(ErrorLog)
            .filter(
                ErrorLog.user_id == user_id,
                ErrorLog.source_exercise == source_exercise,
                ErrorLog.exercise_data.isnot(None)
            )
            .order_by(ErrorLog.created_at.desc())
            .limit(limit)
            .all()
        )
        return [log.exercise_data for log in logs if log.exercise_data]

    # ─── THE 40/30/30 PRIORITIZATION ALGORITHM ──────────────────────

    def get_prioritized_words(
        self,
        user_id: str,
        list_ids: List[int],
        total_count: int = 10,
        unused_ratio: float = BUCKET_UNUSED,
        not_recent_ratio: float = BUCKET_NOT_RECENT,
        high_error_ratio: float = BUCKET_HIGH_ERROR,
    ) -> Tuple[List[dict], dict]:
        """
        Implements the adaptive spaced repetition algorithm:
        - 40% Bucket A: Words NEVER tested (times_tested == 0 or no WordStats record)
        - 30% Bucket B: Words NOT used recently (last_practiced_at > NOT_RECENT_DAYS ago)
        - 30% Bucket C: Words used recently but with the HIGHEST error rate

        Returns: (list_of_word_dicts, distribution_summary)
        """
        now = datetime.now(timezone.utc)
        recent_threshold = now - timedelta(days=NOT_RECENT_DAYS)

        # Desired count per bucket
        count_a = max(1, math.ceil(total_count * unused_ratio))
        count_b = max(1, math.ceil(total_count * not_recent_ratio))
        count_c = max(1, total_count - count_a - count_b)

        # ── Fetch all words from the selected lists with their stats ──
        rows = (
            self.db.query(Word, WordStats)
            .join(list_word_association, list_word_association.c.word_id == Word.id)
            .filter(
                list_word_association.c.list_id.in_(list_ids),
                Word.user_id == user_id,
            )
            .outerjoin(
                WordStats,
                and_(
                    WordStats.word_id == Word.id,
                    WordStats.user_id == user_id,
                ),
            )
            .all()
        )

        # ── Categorize into buckets ──
        bucket_a = []  # Never tested
        bucket_b = []  # Not used recently
        bucket_c = []  # Used recently with errors

        seen_word_ids = set()

        for word, stats in rows:
            if word.id in seen_word_ids:
                continue
            seen_word_ids.add(word.id)

            entry = {
                "word_id": word.id,
                "word_name": word.name,
                "meaning": word.meaning,
                "examples": word.examples or [],
                "times_tested": stats.times_tested if stats else 0,
                "times_failed": stats.times_failed if stats else 0,
                "error_rate": stats.error_rate if stats else 0.0,
                "last_practiced_at": stats.last_practiced_at if stats else None,
            }

            if stats is None or stats.times_tested == 0:
                # Bucket A: Never tested
                entry["priority_bucket"] = "unused"
                bucket_a.append(entry)
            elif stats.last_practiced_at is None or stats.last_practiced_at < recent_threshold:
                # Bucket B: Not used recently (>7 days)
                entry["priority_bucket"] = "not_recent"
                bucket_b.append(entry)
            else:
                # Bucket C: Used recently — sort by error_rate later
                entry["priority_bucket"] = "high_error"
                bucket_c.append(entry)

        # Sort Bucket C by error_rate descending (worst performers first)
        bucket_c.sort(key=lambda w: w["error_rate"], reverse=True)

        # ── Sample from each bucket ──
        # If a bucket doesn't have enough, redistribute to others
        selected_a = self._sample_bucket(bucket_a, count_a)
        selected_b = self._sample_bucket(bucket_b, count_b)
        selected_c = bucket_c[:count_c]  # Already sorted, take top errors

        # Redistribute remaining slots if any bucket was short
        remaining = total_count - len(selected_a) - len(selected_b) - len(selected_c)
        if remaining > 0:
            # Build a pool of all unselected words
            selected_ids = {w["word_id"] for w in selected_a + selected_b + selected_c}
            overflow_pool = [
                w for w in (bucket_a + bucket_b + bucket_c)
                if w["word_id"] not in selected_ids
            ]
            random.shuffle(overflow_pool)
            extras = overflow_pool[:remaining]
            # Assign them a bucket label
            for e in extras:
                e["priority_bucket"] = "redistributed"
            selected_c.extend(extras)

        result = selected_a + selected_b + selected_c
        random.shuffle(result)  # Mix so the order feels natural

        distribution = {
            "unused": len(selected_a),
            "not_recent": len(selected_b),
            "high_error": len(selected_c),
            "total_available": len(seen_word_ids),
        }

        return result, distribution

    def get_prioritized_traps(
        self,
        user_id: str,
        level: str,
        language: str = "en",
        count: int = 3,
    ) -> List[dict]:
        """
        Select grammar traps to inject alongside vocabulary words.
        Priority: untested traps > old traps > traps with high error rate.
        """
        rows = (
            self.db.query(GrammarTrap, UserTrapStats)
            .outerjoin(
                UserTrapStats,
                and_(
                    UserTrapStats.trap_id == GrammarTrap.id,
                    UserTrapStats.user_id == user_id,
                ),
            )
            .filter(
                GrammarTrap.level == level,
                GrammarTrap.language == language,
            )
            .all()
        )

        if not rows:
            return []

        entries = []
        for trap, stats in rows:
            entries.append({
                "trap_id": trap.id,
                "category": trap.category,
                "level": trap.level,
                "trap_prompt": trap.trap_prompt,
                "correct_answer": trap.correct_answer,
                "common_mistakes": trap.common_mistakes or [],
                "explanation": trap.explanation,
                "times_tested": stats.times_tested if stats else 0,
                "error_rate": stats.error_rate if stats else 0.0,
                "last_practiced_at": stats.last_practiced_at if stats else None,
            })

        # Sort: untested first, then by staleness, then by error rate
        def trap_sort_key(t):
            if t["times_tested"] == 0:
                return (0, 0)  # Top priority: never tested
            if t["last_practiced_at"] is None:
                return (0, 0)
            days_ago = (datetime.now(timezone.utc) - t["last_practiced_at"]).days
            if days_ago > NOT_RECENT_DAYS:
                return (1, -days_ago)  # Second priority: old
            return (2, -t["error_rate"])  # Third: high error rate

        entries.sort(key=trap_sort_key)
        return entries[:count]

    def get_adaptive_traps_session(
        self,
        user_id: str,
        level: Optional[str] = None,
        category: Optional[str] = None,
        mode: str = "adaptive",
        limit: int = 10,
        language: str = "en",
    ) -> List[dict]:
        """
        Select a batch of grammar traps using the 40/30/30 adaptive algorithm
        (40% untested, 30% not practiced recently, 30% high error rate),
        ordered from Easy (A1) to Hard (C2).
        """
        now = datetime.now(timezone.utc)
        recent_threshold = now - timedelta(days=NOT_RECENT_DAYS)
        level_weight = {"A1": 1, "A2": 2, "B1": 3, "B2": 4, "C1": 5, "C2": 6}

        query = (
            self.db.query(GrammarTrap, UserTrapStats)
            .outerjoin(
                UserTrapStats,
                and_(
                    UserTrapStats.trap_id == GrammarTrap.id,
                    UserTrapStats.user_id == user_id,
                ),
            )
            .filter(GrammarTrap.language == language)
        )

        if level and level != "all":
            query = query.filter(GrammarTrap.level == level)
        if category and category != "all":
            query = query.filter(GrammarTrap.category == category)

        rows = query.all()
        if not rows:
            return []

        bucket_a = []  # Never tested (40%)
        bucket_b = []  # Not practiced recently >7 days (30%)
        bucket_c = []  # Tested recently, sorted by error_rate desc (30%)

        all_entries = []
        for trap, stats in rows:
            times_tested = stats.times_tested if stats else 0
            times_failed = stats.times_failed if stats else 0
            error_rate = stats.error_rate if stats else 0.0
            consecutive = stats.consecutive_correct if stats else 0
            last_practiced = stats.last_practiced_at if stats else None

            entry = {
                "id": trap.id,
                "category": trap.category,
                "level": trap.level,
                "language": trap.language,
                "trap_prompt": trap.trap_prompt,
                "correct_answer": trap.correct_answer,
                "common_mistakes": trap.common_mistakes or [],
                "explanation": trap.explanation,
                "base_form": trap.base_form,
                "target_form": trap.target_form,
                "transformation_type": trap.transformation_type,
                "times_tested": times_tested,
                "times_failed": times_failed,
                "error_rate": error_rate,
                "consecutive_correct": consecutive,
                "last_practiced_at": last_practiced,
                "is_mastered": consecutive >= 2,
            }
            all_entries.append(entry)

            if times_tested == 0:
                bucket_a.append(entry)
            elif last_practiced is None or last_practiced < recent_threshold:
                bucket_b.append(entry)
            else:
                bucket_c.append(entry)

        if mode == "errors_only":
            failed = [e for e in all_entries if e["times_failed"] > 0]
            failed.sort(
                key=lambda t: (-t["error_rate"], level_weight.get(t["level"], 99), t["id"])
            )
            selected = failed[:limit]
            selected.sort(key=lambda t: (level_weight.get(t["level"], 99), t["id"]))
            return selected

        count_a = max(1, math.ceil(limit * BUCKET_UNUSED))
        count_b = max(1, math.ceil(limit * BUCKET_NOT_RECENT))
        count_c = max(1, limit - count_a - count_b)

        bucket_c.sort(key=lambda t: (-t["error_rate"], -t["times_failed"]))

        selected_a = self._sample_bucket(bucket_a, count_a)
        selected_b = self._sample_bucket(bucket_b, count_b)
        selected_c = bucket_c[:count_c]

        selected = selected_a + selected_b + selected_c
        selected_ids = {t["id"] for t in selected}

        remaining = limit - len(selected)
        if remaining > 0:
            overflow = [e for e in all_entries if e["id"] not in selected_ids]
            # Prefer failed/untested traps during redistribution before already mastered ones
            overflow.sort(key=lambda t: (t["is_mastered"], -t["error_rate"], random.random()))
            selected.extend(overflow[:remaining])

        selected = selected[:limit]
        selected.sort(key=lambda t: (level_weight.get(t["level"], 99), t["id"]))
        return selected

    # ─── Helper ──────────────────────────────────────────────────────

    @staticmethod
    def _sample_bucket(bucket: List[dict], count: int) -> List[dict]:
        """Randomly sample `count` items from a bucket."""
        if len(bucket) <= count:
            return bucket[:]
        return random.sample(bucket, count)

    # ─── Unified Exercise History & Recommendation ───────────────────

    def record_exercise_attempt(
        self,
        user_id: str,
        exercise_type: str,
        exercise_key: str,
        is_correct: bool,
        commit: bool = True,
    ) -> UserExerciseHistory:
        """Record or update a user's completion/attempt for any exercise item."""
        now = datetime.now(timezone.utc)
        key_str = str(exercise_key)
        rec = (
            self.db.query(UserExerciseHistory)
            .filter(
                UserExerciseHistory.user_id == user_id,
                UserExerciseHistory.exercise_type == exercise_type,
                UserExerciseHistory.exercise_key == key_str,
            )
            .first()
        )
        if rec:
            rec.attempts += 1
            if not is_correct:
                rec.times_failed += 1
            rec.last_is_correct = is_correct
            rec.last_completed_at = now
        else:
            rec = UserExerciseHistory(
                user_id=user_id,
                exercise_type=exercise_type,
                exercise_key=key_str,
                attempts=1,
                times_failed=0 if is_correct else 1,
                last_is_correct=is_correct,
                last_completed_at=now,
            )
            self.db.add(rec)
        if commit:
            self.db.commit()
        return rec

    def get_exercise_history_map(
        self, user_id: str, exercise_type: str
    ) -> dict[str, UserExerciseHistory]:
        """Return {exercise_key: UserExerciseHistory} for a user and exercise type."""
        rows = (
            self.db.query(UserExerciseHistory)
            .filter(
                UserExerciseHistory.user_id == user_id,
                UserExerciseHistory.exercise_type == exercise_type,
            )
            .all()
        )
        return {r.exercise_key: r for r in rows}

    def select_adaptive_items(
        self,
        items: list,
        key_fn,
        history_map: dict,
        limit: int,
        extra_failed_keys: set | None = None,
    ) -> list:
        """
        Select up to `limit` items prioritizing unseen exercises (40%),
        stale exercises >7 days (30%), and previously failed exercises (30%),
        avoiding recently passed items unless the pool is exhausted.
        """
        if len(items) <= limit:
            result = items[:]
            random.shuffle(result)
            return result

        now = datetime.now(timezone.utc)
        stale_threshold = now - timedelta(days=NOT_RECENT_DAYS)
        extra_failed = extra_failed_keys or set()

        unseen = []
        stale = []
        failed = []
        recently_passed = []

        for item in items:
            key = str(key_fn(item))
            hist = history_map.get(key)
            if hist is None and key not in extra_failed:
                unseen.append(item)
                continue

            is_failed = (hist is not None and not hist.last_is_correct) or (key in extra_failed)
            ts = hist.last_completed_at if hist else None
            if ts and ts.tzinfo is None:
                ts = ts.replace(tzinfo=timezone.utc)

            if is_failed:
                failed.append((hist.times_failed if hist else 1, item))
            elif ts and ts < stale_threshold:
                stale.append((ts, item))
            else:
                recently_passed.append((ts or now, item))

        failed.sort(key=lambda x: -x[0])
        stale.sort(key=lambda x: x[0])
        recently_passed.sort(key=lambda x: x[0])

        failed_items = [x[1] for x in failed]
        stale_items = [x[1] for x in stale]
        passed_items = [x[1] for x in recently_passed]

        target_unseen = max(1, round(limit * BUCKET_UNUSED)) if unseen else 0
        target_stale = max(1, round(limit * BUCKET_NOT_RECENT)) if stale_items else 0
        target_failed = max(1, limit - target_unseen - target_stale) if failed_items else 0

        selected = []
        selected.extend(random.sample(unseen, min(len(unseen), target_unseen)))
        selected.extend(stale_items[:target_stale])
        selected.extend(failed_items[:target_failed])

        selected_keys = {str(key_fn(it)) for it in selected}
        # Fill remaining slots: unseen first, then failed, then stale, and only then oldest passed
        for pool in (unseen, failed_items, stale_items, passed_items):
            if len(selected) >= limit:
                break
            candidates = [it for it in pool if str(key_fn(it)) not in selected_keys]
            random.shuffle(candidates)
            needed = limit - len(selected)
            for it in candidates[:needed]:
                selected.append(it)
                selected_keys.add(str(key_fn(it)))

        random.shuffle(selected)
        return selected[:limit]

