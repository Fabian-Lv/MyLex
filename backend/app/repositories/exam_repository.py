from typing import Any, Dict, List, Optional
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.models.exam import ExamExercise, SpeakingExercise


class ExamRepository:
    """Data-access layer for ExamExercise and SpeakingExercise."""

    def __init__(self, db: Session):
        self.db = db

    def count_exercises_by_section_prefix(self, prefix: str) -> List[tuple]:
        return (
            self.db.query(
                ExamExercise.section,
                func.count(ExamExercise.id).label("count"),
            )
            .filter(ExamExercise.section.like(f"{prefix}%"))
            .group_by(ExamExercise.section)
            .all()
        )

    def get_exercises_by_section_prefix(self, prefix: str) -> List[ExamExercise]:
        return (
            self.db.query(ExamExercise)
            .filter(ExamExercise.section.like(f"{prefix}%"))
            .all()
        )

    def create_exam_exercise(
        self, section: str, content: Dict[str, Any], level: str = "B2"
    ) -> ExamExercise:
        obj = ExamExercise(section=section, content=content, level=level)
        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)
        return obj

    def get_speaking_part2_pending_images(self, limit: int = 4) -> List[SpeakingExercise]:
        return (
            self.db.query(SpeakingExercise)
            .filter(
                SpeakingExercise.part == 2,
                or_(
                    SpeakingExercise.image1_url.is_(None),
                    SpeakingExercise.image2_url.is_(None),
                    SpeakingExercise.image1_url == "",
                    SpeakingExercise.image2_url == "",
                ),
            )
            .limit(limit)
            .all()
        )

    def count_speaking_part2_pending_images(self) -> int:
        return (
            self.db.query(SpeakingExercise)
            .filter(
                SpeakingExercise.part == 2,
                or_(
                    SpeakingExercise.image1_url.is_(None),
                    SpeakingExercise.image2_url.is_(None),
                    SpeakingExercise.image1_url == "",
                    SpeakingExercise.image2_url == "",
                ),
            )
            .count()
        )

    def get_speaking_exercise(
        self, exercise_id: int, part: Optional[int] = None
    ) -> Optional[SpeakingExercise]:
        query = self.db.query(SpeakingExercise).filter(
            SpeakingExercise.id == exercise_id
        )
        if part is not None:
            query = query.filter(SpeakingExercise.part == part)
        return query.first()

    def update_speaking_images(
        self, ex: SpeakingExercise, image1_url: str, image2_url: str
    ) -> SpeakingExercise:
        ex.image1_url = image1_url
        ex.image2_url = image2_url
        self.db.commit()
        self.db.refresh(ex)
        return ex

    def create_speaking_exercise(
        self,
        part: int,
        prompt: str,
        image1_url: Optional[str] = None,
        image2_url: Optional[str] = None,
        options: Optional[List[str]] = None,
        discussion_q: Optional[List[str]] = None,
    ) -> SpeakingExercise:
        obj = SpeakingExercise(
            part=part,
            prompt=prompt,
            image1_url=image1_url,
            image2_url=image2_url,
            options=options,
            discussion_q=discussion_q,
        )
        self.db.add(obj)
        self.db.commit()
        self.db.refresh(obj)
        return obj
