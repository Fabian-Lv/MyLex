from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.writing_schema import (
    DocumentCreate,
    DocumentUpdate,
    DocumentResponse,
    DeleteDocumentResponse,
    HowToSayRequest,
    HowToSayResponse,
)
from app.schemas.writing_ai_schema import (
    GenerateTranslationTextRequest,
    GenerateTranslationTextResponse,
    StructuredWritingCorrectionRequest,
    StructuredWritingCorrectionResponse,
)
from app.services.core.ai_service import AIService
from app.services.practice.adaptive_writing_service import AdaptiveWritingService
from app.services.practice.writing_service import WritingService
from app.services.core.usage_service import check_and_increment_limit, UsageLimitException

router = APIRouter()
ai_service = AIService()


def get_writing_service(db: Session = Depends(get_db)) -> WritingService:
    return WritingService(db)


@router.post("/generate-translation-prompt", response_model=GenerateTranslationTextResponse)
async def generate_translation_prompt(
    request: GenerateTranslationTextRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Generate an engaging natural text for translation based on:
    - 40% Unused words
    - 30% Forgotten words (>7 days)
    - 30% Words with highest failure rate
    - Curated grammar/Use of English traps
    """
    check_and_increment_limit(db, current_user, "daily_writing_corrections")
    service = AdaptiveWritingService(db)
    return await service.generate_text_for_translation(current_user.id, request)


@router.post("/correct-structured", response_model=StructuredWritingCorrectionResponse)
async def correct_structured_translation(
    request: StructuredWritingCorrectionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Correct student's translation with structured JSON output and automatically:
    - Increments word times_tested and times_failed
    - Updates error_rate and consecutive_correct counters
    - Updates grammar trap stats
    - Records detailed error logs for future personalization
    """
    service = AdaptiveWritingService(db)
    return await service.correct_translation_and_update_stats(current_user.id, request)


@router.get("/", response_model=List[DocumentResponse])
def get_documents(
    service: WritingService = Depends(get_writing_service),
    current_user: User = Depends(get_current_user),
):
    return service.get_user_documents(current_user.id)


@router.post("/", response_model=DocumentResponse)
def create_document(
    doc_in: DocumentCreate,
    service: WritingService = Depends(get_writing_service),
    current_user: User = Depends(get_current_user),
):
    return service.create_document(current_user.id, doc_in)


@router.get("/{doc_id}", response_model=DocumentResponse)
def get_document(
    doc_id: int,
    service: WritingService = Depends(get_writing_service),
    current_user: User = Depends(get_current_user),
):
    return service.get_document(current_user.id, doc_id)


@router.put("/{doc_id}", response_model=DocumentResponse)
def update_document(
    doc_id: int,
    doc_in: DocumentUpdate,
    service: WritingService = Depends(get_writing_service),
    current_user: User = Depends(get_current_user),
):
    return service.update_document(current_user.id, doc_id, doc_in)


@router.delete("/{doc_id}", response_model=DeleteDocumentResponse)
def delete_document(
    doc_id: int,
    service: WritingService = Depends(get_writing_service),
    current_user: User = Depends(get_current_user),
):
    return service.delete_document(current_user.id, doc_id)


@router.post("/how-to-say", response_model=HowToSayResponse)
async def how_to_say(
    request: HowToSayRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if request.use_ai:
        try:
            check_and_increment_limit(db, current_user, "daily_how_to_say")
        except UsageLimitException as e:
            raise HTTPException(status_code=429, detail=str(e))

    ai_lang = "es"
    if current_user.profile:
        profile_obj = (
            current_user.profile[0]
            if isinstance(current_user.profile, list)
            else current_user.profile
        )
        if profile_obj and hasattr(profile_obj, "ai_language"):
            ai_lang = profile_obj.ai_language

    return await ai_service.how_to_say(
        phrase=request.text,
        source_lang=request.source_language,
        target_lang=request.target_language,
        use_ai=request.use_ai,
        ai_language=ai_lang,
    )
