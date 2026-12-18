from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.roadmap_schema import (
    RoadmapOverviewResponse, TopicTheoryResponse,
    QuestionsListResponse, SubmitPracticeRequest, SubmitPracticeResponse
)
from app.services.practice.roadmap_service import roadmap_service


router = APIRouter()


@router.get("/topics", response_model=RoadmapOverviewResponse)
def get_roadmap_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns all 11 grammar topics in order, along with the user's unlock/mastery status.
    """
    return roadmap_service.get_roadmap_overview(db, current_user.id)


@router.get("/topics/{slug}/theory", response_model=TopicTheoryResponse)
def get_topic_theory(
    slug: str,
    language: str = Query(default="en"),
    current_user: User = Depends(get_current_user)
):
    """
    Returns full grammar theory, examples, and common mistakes for a specific topic.
    """
    theory = roadmap_service.get_topic_theory(slug, language=language)
    if not theory:
        raise HTTPException(status_code=404, detail=f"Grammar topic theory not found: {slug}")
    return theory


@router.get("/topics/{slug}/exercises", response_model=QuestionsListResponse)
def get_study_exercises(
    slug: str,
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Study mode: retrieves questions from the question bank for practicing the theory.
    Answers in this mode ARE NOT logged as errors in the database.
    """
    return roadmap_service.get_study_questions(db, slug, limit=limit)


@router.post("/topics/{slug}/practice", response_model=QuestionsListResponse)
def get_adaptive_practice(
    slug: str,
    limit: int = Query(default=10, ge=1, le=50),
    errors_only: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Adaptive practice mode: selects questions using the 40/30/30 algorithm
    (40% unused, 30% stale >7 days, 30% highest error rate).
    """
    return roadmap_service.get_adaptive_practice_questions(
        db, current_user.id, slug, limit=limit, errors_only=errors_only
    )


@router.post("/topics/{slug}/submit-practice", response_model=SubmitPracticeResponse)
def submit_practice(
    slug: str,
    request: SubmitPracticeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Validates practice answers, records errors in ErrorLog, updates topic mastery,
    and automatically unlocks the next topic in line upon mastering (>= 0.8).
    """
    return roadmap_service.submit_practice(db, current_user.id, slug, request.answers)


@router.post("/topics/{slug}/mark-read")
def mark_topic_theory_read(
    slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Marks that the user has reviewed the theory for this topic.
    """
    return roadmap_service.mark_theory_read(db, current_user.id, slug)
