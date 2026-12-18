import os
import json
import random
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_

from app.models.exam import UserTopicProgress
from app.models.word_stats import ErrorLog
from app.repositories.roadmap_repository import RoadmapRepository
from app.repositories.word_stats_repository import WordStatsRepository
from app.schemas.roadmap_schema import (
    TopicStatusItem, RoadmapOverviewResponse,
    TopicTheoryResponse, QuestionItemOut, QuestionsListResponse,
    AnswerSubmission, AnswerResultDetail, SubmitPracticeResponse
)


from app.core.paths import DATA_DIR
THEORY_DIR = os.path.join(DATA_DIR, "grammar_theory")
THEORY_AUDIO_DIR = os.path.join(DATA_DIR, "theory_audio")


class RoadmapService:

    def _load_all_topic_theory_metadata(self) -> List[Dict[str, Any]]:
        topics = []
        if not os.path.exists(THEORY_DIR):
            return topics

        for filename in os.listdir(THEORY_DIR):
            if filename.endswith(".json"):
                filepath = os.path.join(THEORY_DIR, filename)
                try:
                    with open(filepath, "r", encoding="utf-8") as f:
                        data = json.load(f)
                        topics.append({
                            "topic_slug": data.get("topic_slug", filename.replace(".json", "")),
                            "title": data.get("title", ""),
                            "order_index": data.get("order_index", 999),
                            "level_range": data.get("level_range", "B2"),
                            "summary": data.get("summary", "")
                        })
                except Exception:
                    continue

        topics.sort(key=lambda x: x["order_index"])
        return topics

    def get_roadmap_overview(self, db: Session, user_id: str) -> RoadmapOverviewResponse:
        all_topics = self._load_all_topic_theory_metadata()
        if not all_topics:
            return RoadmapOverviewResponse(topics=[], overall_progress=0.0)

        # Get existing user progress
        repo = RoadmapRepository(db)
        existing_progress = repo.get_user_progress_all(user_id)
        progress_map = {p.topic_slug: p for p in existing_progress}

        # If user has no records, initialize first topic as in_progress, others as locked
        items: List[TopicStatusItem] = []
        needs_commit = False

        for idx, t in enumerate(all_topics):
            slug = t["topic_slug"]
            prog = progress_map.get(slug)

            if not prog:
                default_status = "in_progress" if idx == 0 else "locked"
                prog = UserTopicProgress(
                    user_id=user_id,
                    topic_slug=slug,
                    status=default_status,
                    exercises_done=0,
                    practice_done=0,
                    mastery_score=0.0
                )
                repo.add_topic_progress(prog)
                needs_commit = True

            items.append(TopicStatusItem(
                topic_slug=slug,
                title=t["title"],
                order_index=t["order_index"],
                level_range=t["level_range"],
                summary=t["summary"],
                status=prog.status,
                exercises_done=prog.exercises_done,
                practice_done=prog.practice_done,
                mastery_score=round(prog.mastery_score, 2)
            ))

        if needs_commit:
            repo.commit()

        mastered_count = sum(1 for it in items if it.status == "mastered")
        overall = round((mastered_count / len(items)) * 100, 1) if items else 0.0

        return RoadmapOverviewResponse(topics=items, overall_progress=overall)

    def get_topic_theory(self, slug: str, language: str = "en") -> Optional[TopicTheoryResponse]:
        filepath = os.path.join(THEORY_DIR, f"{slug}.json")
        if not os.path.exists(filepath):
            return None

        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)

        concepts_data = data.get("concepts", [])
        sections_data = data.get("sections", [])
        if not concepts_data and sections_data:
            concepts_data = [
                {
                    "concept": s.get("heading", "Grammar Concept"),
                    "content": s.get("description", ""),
                    "rules": s.get("rules", []),
                    "examples": s.get("examples", [])
                }
                for s in sections_data
            ]
        if not sections_data and concepts_data:
            sections_data = [
                {
                    "heading": c.get("concept", "Grammar Concept"),
                    "description": c.get("content", ""),
                    "rules": c.get("rules", []),
                    "examples": c.get("examples", [])
                }
                for c in concepts_data
            ]

        from app.services.core.storage_service import storage_service

        lang = (language or data.get("language") or "en").strip().lower()
        audio_manifest: Dict[str, str] = {}
        for key in storage_service.list_files(f"theory_audio/{lang}/{slug}", suffix=".mp3", use_cache=True):
            fname = key.rsplit("/", 1)[-1]
            seg_id = fname[:-4]
            audio_manifest[seg_id] = storage_service.get_url(key)

        return TopicTheoryResponse(
            topic_slug=data["topic_slug"],
            title=data["title"],
            order_index=data.get("order_index", 1),
            level_range=data.get("level_range", "B2"),
            summary=data.get("summary", ""),
            concepts=concepts_data,
            sections=sections_data,
            common_mistakes=data.get("common_mistakes", []),
            audio_manifest=audio_manifest
        )

    def get_study_questions(self, db: Session, topic_slug: str, limit: int = 10) -> QuestionsListResponse:
        """
        Study/Theory mode exercises: fetches questions from the database bank.
        Results are NOT saved as errors in the database.
        """
        questions = RoadmapRepository(db).get_random_questions_by_topic(topic_slug, limit=limit)

        out_list = [
            QuestionItemOut(
                id=q.id,
                topic_slug=q.topic_slug,
                question_type=q.question_type,
                level=q.level,
                stem=q.stem,
                options=q.options,
                hint=q.hint
            ) for q in questions
        ]

        return QuestionsListResponse(
            topic_slug=topic_slug,
            mode="study",
            total=len(out_list),
            questions=out_list
        )

    def get_adaptive_practice_questions(
        self, db: Session, user_id: str, topic_slug: str, limit: int = 10, errors_only: bool = False
    ) -> QuestionsListResponse:
        """
        Adaptive practice mode exercises using the 40/30/30 formula:
        - 40%: Questions never failed/seen by the user
        - 30%: Stale questions (not practiced recently >7 days ago)
        - 30%: Questions where the user made errors (ranked by failure count & recency)
        """
        repo = RoadmapRepository(db)
        all_q = repo.get_all_questions_by_topic(topic_slug)

        if not all_q:
            return QuestionsListResponse(topic_slug=topic_slug, mode="practice", total=0, questions=[])

        error_logs = repo.get_roadmap_error_logs(user_id, topic_slug)

        now = datetime.now(timezone.utc)
        stale_threshold = now - timedelta(days=7)

        fail_counts: Dict[int, int] = {}
        last_failed_at: Dict[int, datetime] = {}
        stem_to_id = {q.stem: q.id for q in all_q}

        for log in error_logs:
            q_id = None
            if isinstance(log.exercise_data, dict):
                q_id = log.exercise_data.get("question_id")
            if not q_id and log.word_name in stem_to_id:
                q_id = stem_to_id[log.word_name]
            if not q_id:
                continue
            fail_counts[q_id] = fail_counts.get(q_id, 0) + 1
            if q_id not in last_failed_at and log.created_at:
                last_failed_at[q_id] = log.created_at

        failed_questions = [q for q in all_q if q.id in fail_counts]
        failed_questions.sort(key=lambda q: (-fail_counts.get(q.id, 0), q.id))

        if errors_only:
            selected = failed_questions[:limit]
            out_list = [
                QuestionItemOut(
                    id=q.id,
                    topic_slug=q.topic_slug,
                    question_type=q.question_type,
                    level=q.level,
                    stem=q.stem,
                    options=q.options,
                    hint=q.hint
                ) for q in selected
            ]
            return QuestionsListResponse(
                topic_slug=topic_slug,
                mode="errors",
                total=len(out_list),
                questions=out_list
            )

        stats_repo = WordStatsRepository(db)
        history_map = stats_repo.get_exercise_history_map(user_id, f"grammar_roadmap:{topic_slug}")
        extra_failed_keys = {str(qid) for qid in fail_counts.keys()}
        selected = stats_repo.select_adaptive_items(
            items=all_q,
            key_fn=lambda q: str(q.id),
            history_map=history_map,
            limit=limit,
            extra_failed_keys=extra_failed_keys,
        )

        out_list = [
            QuestionItemOut(
                id=q.id,
                topic_slug=q.topic_slug,
                question_type=q.question_type,
                level=q.level,
                stem=q.stem,
                options=q.options,
                hint=q.hint
            ) for q in selected
        ]

        return QuestionsListResponse(
            topic_slug=topic_slug,
            mode="practice",
            total=len(out_list),
            questions=out_list
        )

    def submit_practice(
        self, db: Session, user_id: str, topic_slug: str, answers: List[AnswerSubmission]
    ) -> SubmitPracticeResponse:
        """
        Validates practice answers, records errors in ErrorLog, updates UserTopicProgress,
        and unlocks the next topic if mastery threshold (>= 0.8) is reached.
        """
        if not answers:
            return SubmitPracticeResponse(
                score=0, total=0, percentage=0.0, mastery_score=0.0,
                new_status="in_progress", results=[]
            )

        repo = RoadmapRepository(db)
        q_ids = [a.question_id for a in answers]
        questions = repo.get_questions_by_ids(q_ids)
        q_map = {q.id: q for q in questions}

        results: List[AnswerResultDetail] = []
        score = 0

        for ans in answers:
            q = q_map.get(ans.question_id)
            if not q:
                continue

            user_norm = ans.user_answer.strip().lower()
            correct_norm = q.correct_answer.strip().lower()

            # Multiple choice match: e.g. "A" vs "A: visited" or exact text match
            is_correct = (
                user_norm == correct_norm or
                user_norm == correct_norm.split(":")[0].strip() or
                correct_norm.startswith(f"{user_norm}:") or
                correct_norm.endswith(f" {user_norm}")
            )

            if is_correct:
                score += 1
            else:
                # RECORD ERROR IN DB (Strictly in Practice Mode)
                err = ErrorLog(
                    user_id=user_id,
                    source_exercise="grammar_roadmap",
                    error_category=topic_slug,
                    error_type="exercise",
                    word_name=q.stem,
                    user_input=ans.user_answer,
                    correct_answer=q.correct_answer,
                    explanation=None,
                    exercise_data={
                        "question_id": q.id,
                        "topic_slug": q.topic_slug,
                        "question_type": q.question_type,
                        "level": q.level,
                        "stem": q.stem,
                        "options": q.options,
                        "hint": q.hint,
                        "correct_answer": q.correct_answer,
                    }
                )
                repo.add_error_log(err)

            stats_repo = WordStatsRepository(db)
            stats_repo.record_exercise_attempt(
                user_id=user_id,
                exercise_type=f"grammar_roadmap:{topic_slug}",
                exercise_key=str(q.id),
                is_correct=is_correct,
                commit=False,
            )

            results.append(AnswerResultDetail(
                question_id=q.id,
                stem=q.stem,
                user_answer=ans.user_answer,
                correct_answer=q.correct_answer,
                is_correct=is_correct,
                explanation=q.explanation
            ))

        total = len(results)
        pct = round((score / total) * 100, 1) if total > 0 else 0.0

        # Update UserTopicProgress
        prog = repo.get_user_topic_progress(user_id, topic_slug)

        if not prog:
            prog = UserTopicProgress(
                user_id=user_id,
                topic_slug=topic_slug,
                status="in_progress",
                exercises_done=0,
                practice_done=0,
                mastery_score=0.0
            )
            repo.add_topic_progress(prog)

        prog.practice_done += 1
        current_run_ratio = score / total if total > 0 else 0.0
        # Rolling weighted mastery
        prog.mastery_score = round(0.6 * prog.mastery_score + 0.4 * current_run_ratio, 2)

        if total >= 5 and (prog.mastery_score >= 0.8 or (current_run_ratio >= 0.8 and prog.practice_done >= 1)):
            prog.status = "mastered"
            # Unlock the next topic in order
            all_topics = self._load_all_topic_theory_metadata()
            current_idx = next((i for i, t in enumerate(all_topics) if t["topic_slug"] == topic_slug), -1)
            if current_idx != -1 and current_idx + 1 < len(all_topics):
                next_slug = all_topics[current_idx + 1]["topic_slug"]
                next_prog = repo.get_user_topic_progress(user_id, next_slug)
                if next_prog and next_prog.status == "locked":
                    next_prog.status = "in_progress"
                elif not next_prog:
                    new_next = UserTopicProgress(
                        user_id=user_id,
                        topic_slug=next_slug,
                        status="in_progress",
                        exercises_done=0,
                        practice_done=0,
                        mastery_score=0.0
                    )
                    repo.add_topic_progress(new_next)

        repo.commit()
        repo.refresh(prog)

        return SubmitPracticeResponse(
            score=score,
            total=total,
            percentage=pct,
            mastery_score=prog.mastery_score,
            new_status=prog.status,
            results=results
        )

    def mark_theory_read(self, db: Session, user_id: str, topic_slug: str):
        repo = RoadmapRepository(db)
        prog = repo.get_user_topic_progress(user_id, topic_slug)

        if not prog:
            prog = UserTopicProgress(
                user_id=user_id,
                topic_slug=topic_slug,
                status="in_progress",
                exercises_done=1,
                practice_done=0,
                mastery_score=0.1
            )
            repo.add_topic_progress(prog)
        else:
            prog.exercises_done += 1

        repo.commit()
        return {"status": "ok", "exercises_done": prog.exercises_done}


roadmap_service = RoadmapService()
