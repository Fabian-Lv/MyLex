from typing import Any, Dict, List, Optional
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.exam import GrammarTopicQuestion, UserTopicProgress
from app.models.word_stats import ErrorLog


class RoadmapRepository:
    """Data-access layer for Grammar Roadmap questions, progress, and logs."""

    def __init__(self, db: Session):
        self.db = db

    def get_question_counts_by_topic_and_type(self) -> List[tuple]:
        return (
            self.db.query(
                GrammarTopicQuestion.topic_slug,
                GrammarTopicQuestion.question_type,
                func.count(GrammarTopicQuestion.id).label("count"),
            )
            .group_by(
                GrammarTopicQuestion.topic_slug,
                GrammarTopicQuestion.question_type,
            )
            .all()
        )

    def bulk_insert_questions(self, questions: List[Dict[str, Any]]) -> int:
        inserted = 0
        for q in questions:
            obj = GrammarTopicQuestion(
                topic_slug=q["topic_slug"],
                question_type=q["question_type"],
                level=q.get("level", "B2"),
                stem=q["stem"],
                options=q.get("options"),
                correct_answer=q["correct_answer"],
                explanation=q.get("explanation"),
                hint=q.get("hint"),
            )
            self.db.add(obj)
            inserted += 1
        self.db.commit()
        return inserted

    def get_random_questions_by_topic(
        self, topic_slug: str, limit: int = 10
    ) -> List[GrammarTopicQuestion]:
        return (
            self.db.query(GrammarTopicQuestion)
            .filter(GrammarTopicQuestion.topic_slug == topic_slug)
            .order_by(func.random())
            .limit(limit)
            .all()
        )

    def get_all_questions_by_topic(
        self, topic_slug: str
    ) -> List[GrammarTopicQuestion]:
        return (
            self.db.query(GrammarTopicQuestion)
            .filter(GrammarTopicQuestion.topic_slug == topic_slug)
            .all()
        )

    def get_questions_by_ids(self, q_ids: List[int]) -> List[GrammarTopicQuestion]:
        return (
            self.db.query(GrammarTopicQuestion)
            .filter(GrammarTopicQuestion.id.in_(q_ids))
            .all()
        )

    def get_user_progress_all(self, user_id: str) -> List[UserTopicProgress]:
        return (
            self.db.query(UserTopicProgress)
            .filter(UserTopicProgress.user_id == user_id)
            .all()
        )

    def get_user_topic_progress(
        self, user_id: str, topic_slug: str
    ) -> Optional[UserTopicProgress]:
        return (
            self.db.query(UserTopicProgress)
            .filter(
                UserTopicProgress.user_id == user_id,
                UserTopicProgress.topic_slug == topic_slug,
            )
            .first()
        )

    def add_topic_progress(self, progress: UserTopicProgress) -> UserTopicProgress:
        self.db.add(progress)
        return progress

    def get_roadmap_error_logs(
        self, user_id: str, topic_slug: str
    ) -> List[ErrorLog]:
        return (
            self.db.query(ErrorLog)
            .filter(
                ErrorLog.user_id == user_id,
                ErrorLog.source_exercise == "grammar_roadmap",
                ErrorLog.error_category == topic_slug,
            )
            .order_by(ErrorLog.created_at.desc())
            .all()
        )

    def add_error_log(self, err: ErrorLog) -> None:
        self.db.add(err)

    def commit(self) -> None:
        self.db.commit()

    def refresh(self, obj: Any) -> None:
        self.db.refresh(obj)
