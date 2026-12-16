from fastapi import APIRouter, HTTPException, Depends
from typing import List
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.grammar_schema import GrammarTopicResponse, LanguageGrammarTopicsResponse
from app.schemas.grammar_practice_schema import GenerateExercisesRequest, GenerateExercisesResponse, RecordGrammarResultRequest
from app.services.practice.grammar_service import grammar_service
from app.services.practice.grammar_practice_service import grammar_practice_service
from app.services.core.usage_service import check_and_increment_limit


router = APIRouter()

@router.get("/{language_code}", response_model=LanguageGrammarTopicsResponse)
def get_grammar_topics(language_code: str):
    """
    Get all supported grammar topics and their dynamics for a specific language.
    """
    topics = grammar_service.get_topics_by_language(language_code)
    if not topics:
        raise HTTPException(status_code=404, detail=f"No grammar topics found for language: {language_code}")
    
    return LanguageGrammarTopicsResponse(
        language_code=language_code,
        topics=topics
    )

@router.post("/generate-exercises", response_model=GenerateExercisesResponse)
async def generate_grammar_exercises(
    request: GenerateExercisesRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate grammar exercises based on vocabulary lists and grammar topics.
    """
    if request.mode == "ai":
        check_and_increment_limit(db, current_user, "daily_grammar_ai_exercises", 1)

    exercises = await grammar_practice_service.generate_exercises(
        db=db,
        user_id=current_user.id,
        list_ids=request.list_ids or [],
        topic_ids=request.topic_ids,
        language=request.language,
        mode=request.mode
    )
    return GenerateExercisesResponse(exercises=exercises)


@router.post("/record-result")
def record_grammar_result(
    request: RecordGrammarResultRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Record a Grammar Practice exercise attempt (logs mistakes for adaptive selection)."""
    return grammar_practice_service.record_exercise_result(db, current_user.id, request)


from app.services.practice.use_of_english_service import UseOfEnglishService
from app.schemas.use_of_english_schema import (
    UseOfEnglishGenerateRequest,
    UseOfEnglishValidateRequest,
    UseOfEnglishValidateResponse,
    AdvancedAnalyticsResponse
)

@router.post("/use-of-english/generate", response_model=GenerateExercisesResponse)
async def generate_use_of_english(
    request: UseOfEnglishGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate Cambridge / IELTS style Use of English exercises using:
    - User's vocabulary words
    - Curated grammar traps (collocations, prepositions, false friends, transformations)
    - User's historical error profile
    """
    check_and_increment_limit(db, current_user, "daily_grammar_ai_exercises", 1)
    service = UseOfEnglishService(db)
    exercises = await service.generate_personalized_exercises(current_user.id, request)
    return GenerateExercisesResponse(exercises=exercises)


@router.post("/use-of-english/validate", response_model=UseOfEnglishValidateResponse)
async def validate_use_of_english(
    request: UseOfEnglishValidateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Validate student answers to Use of English exercises, score results,
    and automatically update word error rates and trap statistics.
    """
    service = UseOfEnglishService(db)
    return await service.validate_answers_and_record_stats(current_user.id, request)


@router.get("/analytics/advanced", response_model=AdvancedAnalyticsResponse)
def get_advanced_grammar_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get detailed breakdown of words with highest error rate,
    stale words due for spaced-repetition review, and persistent grammar traps.
    """
    service = UseOfEnglishService(db)
    return service.get_advanced_analytics(current_user.id)

