import json
import os
from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.api.routes.admin_content_routes import verify_admin
from app.models.user import User
from app.services.vocabulary.word_stats_service import WordStatsService
from app.schemas.word_stats import (
    WordStatsResponse,
    WordStatsUpdate,
    BulkStatsUpdate,
    TrapStatsResponse,
    TrapStatsUpdate,
    BulkTrapStatsUpdate,
    PrioritizedSelectionResponse,
    TrapWithUserStatsResponse,
    LogWordLookupRequest,
    RecoveryDataResponse,
    ErrorLogResponse,
    TrapsSummaryResponse,
    BulkWordStatsResponse,
    LogWordLookupResponse,
    ErrorsAnalyticsResponse,
    SeedTrapsResponse,
)

router = APIRouter()

def get_word_stats_service(db: Session = Depends(get_db)) -> WordStatsService:
    return WordStatsService(db)


@router.post("/prioritized-selection", response_model=PrioritizedSelectionResponse)
def get_prioritized_selection(
    request: Request,
    list_ids: List[int],
    total_words: int = Query(default=8, ge=1, le=30),
    include_traps: bool = Query(default=True),
    level: str = Query(default="B1"),
    trap_count: int = Query(default=2, ge=0, le=10),
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """
    Core algorithmic endpoint:
    Selects words from user lists using the 40/30/30 Spaced Repetition logic:
    - 40% Unused words (never tested)
    - 30% Not recently tested (>7 days)
    - 30% Recently tested with highest error rate
    Plus prioritized grammar traps/false friends/prepositions from the database.
    """
    return service.get_selection_for_exercise(
        user_id=current_user.id,
        list_ids=list_ids,
        total_words=total_words,
        include_traps=include_traps,
        level=level,
        trap_count=trap_count
    )


@router.post("/word", response_model=WordStatsResponse)
def record_single_word_stat(
    request: Request,
    payload: WordStatsUpdate,
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Record a test result for a single vocabulary word."""
    return service.record_word_result(current_user.id, payload)


@router.post("/words/bulk", response_model=BulkWordStatsResponse)
def record_bulk_word_stats(
    request: Request,
    payload: BulkStatsUpdate,
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Record test results for multiple words in batch (e.g. after a writing correction)."""
    return service.record_bulk_word_results(current_user.id, payload)


@router.post("/trap", response_model=TrapStatsResponse)
def record_single_trap_stat(
    request: Request,
    payload: TrapStatsUpdate,
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Record a test result for a shared grammar trap / use of english pattern."""
    return service.record_trap_result(current_user.id, payload)


@router.get("/traps", response_model=List[TrapWithUserStatsResponse])
def get_grammar_traps(
    request: Request,
    category: Optional[str] = Query(default=None),
    level: Optional[str] = Query(default=None),
    order_by_difficulty: bool = Query(default=True),
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """
    Retrieve all grammar traps ordered from easy to difficult,
    annotated with the user's test history and error rates.
    """
    return service.get_all_traps_with_user_stats(
        user_id=current_user.id,
        category=category,
        level=level,
        order_by_difficulty=order_by_difficulty
    )


@router.get("/traps/summary", response_model=TrapsSummaryResponse)
def get_grammar_traps_summary(
    request: Request,
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Get aggregate stats for the user in the traps question bank."""
    return service.get_traps_summary(user_id=current_user.id)


@router.get("/traps/adaptive-session", response_model=List[TrapWithUserStatsResponse])
def get_adaptive_grammar_traps_session(
    request: Request,
    category: Optional[str] = Query(default=None),
    level: Optional[str] = Query(default=None),
    mode: str = Query(default="adaptive", pattern="^(adaptive|errors_only)$"),
    limit: int = Query(default=10, ge=1, le=30),
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Select traps on demand using the 40/30/30 adaptive algorithm ordered Easy -> Hard."""
    return service.get_adaptive_traps_session(
        user_id=current_user.id,
        category=category,
        level=level,
        mode=mode,
        limit=limit,
    )


@router.get("/words", response_model=List[WordStatsResponse])
def get_user_word_stats(
    request: Request,
    list_id: Optional[int] = Query(default=None),
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Get the user's cumulative error rate and practice stats for all words or a specific list."""
    return service.get_user_word_stats(current_user.id, list_id=list_id)


@router.post("/log-word-lookup", response_model=LogWordLookupResponse)
def log_word_lookup(
    request: Request,
    payload: LogWordLookupRequest,
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Log a word searched in dictionary or pronunciation studio."""
    return service.log_user_word_lookup(
        user_id=current_user.id,
        word=payload.word,
        source=payload.source
    )


@router.get("/recovery-data", response_model=RecoveryDataResponse)
def get_recovery_data(
    request: Request,
    source_exercise: Optional[str] = Query(default=None),
    mode: str = Query(default="auto"),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """
    Retrieve user error items:
    - If mode == 'ai': returns words from writing errors, dictionary lookups, pronunciation lookups.
    - If same menu: returns the full exercises previously failed.
    """
    return service.get_recovery_data(
        user_id=current_user.id,
        source_exercise=source_exercise,
        mode=mode,
        limit=limit
    )


@router.get("/error-logs", response_model=List[ErrorLogResponse])
def get_user_error_logs(
    request: Request,
    source_exercise: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Retrieve error history / mistakes audit log."""
    return service.get_user_error_logs(current_user.id, source_exercise=source_exercise, limit=limit)


@router.get("/errors-analytics", response_model=ErrorsAnalyticsResponse)
def get_errors_analytics(
    request: Request,
    current_user: User = Depends(get_current_user),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Aggregate grammar and Cambridge exam errors classified by progress status."""
    return service.get_errors_analytics(current_user.id)


@router.post("/seed-traps", response_model=SeedTrapsResponse)
def seed_traps(
    request: Request,
    _admin: bool = Depends(verify_admin),
    service: WordStatsService = Depends(get_word_stats_service)
):
    """Utility endpoint to seed initial grammar traps if empty."""
    data = service._load_initial_traps_from_dir()
    if data:
        count = service.seed_initial_traps_if_empty(data)
        return {"status": True, "seeded_count": count}
    return {"status": False, "message": "Traps seed folder not found or empty"}

