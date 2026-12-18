import hmac
from fastapi import APIRouter, HTTPException, Depends, Query, Header, Request
from sqlalchemy.orm import Session
from typing import Optional, List, Dict, Any

from app.core.database import get_db
from app.core.config import settings
from app.services.core.admin_content_service import admin_content_service
from app.services.exam.exam_service import exam_service
from app.schemas.roadmap_schema import AdminAddQuestionsRequest
from app.schemas.admin_content import (
    AddReadingExerciseRequest,
    AddWritingPromptRequest,
    AddListeningExerciseRequest,
    UploadSpeakingImagesRequest,
    CreateSpeakingExerciseRequest,
    GenerateMissingAudioRequest,
    AddGrammarTheoryRequest,
)


router = APIRouter()


def verify_admin(
    x_admin_key: Optional[str] = Header(None, alias="X-Admin-Key"),
):
    """
    Requires a valid X-Admin-Key header matching settings.ADMIN_API_KEY.
    """
    valid_key = settings.ADMIN_API_KEY
    if not valid_key or not x_admin_key:
        raise HTTPException(status_code=403, detail="Unauthorized: Admin access required")

    if not hmac.compare_digest(x_admin_key, valid_key):
        raise HTTPException(status_code=403, detail="Unauthorized: Invalid admin key")

    return True


# ==========================================
# 1. Grammar Roadmap Ingestion
# ==========================================
@router.get("/grammar-roadmap/stats")
def get_roadmap_stats(
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    return admin_content_service.get_roadmap_stats(db)


@router.post("/grammar-roadmap/add")
def add_roadmap_questions(
    request: AdminAddQuestionsRequest,
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    q_dicts = [q.model_dump() for q in request.questions]
    return admin_content_service.add_roadmap_questions(db, q_dicts)


@router.post("/grammar-theory/add")
def add_grammar_theory(
    request: AddGrammarTheoryRequest,
    _auth: bool = Depends(verify_admin)
):
    """
    Creates a new grammar_theory/<topic_slug>.json file if missing, or merges
    missing concepts and common_mistakes into an existing topic when only_if_missing=True.
    """
    return admin_content_service.add_grammar_theory(
        topic_slug=request.topic_slug,
        title=request.title,
        order_index=request.order_index,
        level_range=request.level_range,
        summary=request.summary,
        concepts=[c.model_dump() for c in request.concepts],
        common_mistakes=[m.model_dump() for m in request.common_mistakes],
        only_if_missing=request.only_if_missing,
    )


# ==========================================
# 2. Reading Ingestion (Parts 1 - 7)
# ==========================================
@router.get("/reading/stats")
def get_reading_stats(
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    return admin_content_service.get_reading_stats(db)


@router.post("/reading/part/{part_number}/add")
def add_reading_exercise(
    part_number: int,
    request: AddReadingExerciseRequest,
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    if not (1 <= part_number <= 7):
        raise HTTPException(status_code=400, detail="Part number must be between 1 and 7")
    return admin_content_service.add_reading_exercise(db, part_number, request.content, request.level)


# ==========================================
# 3. Writing Ingestion
# ==========================================
@router.get("/writing/prompts")
def get_writing_prompts(
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    return admin_content_service.get_writing_prompts(db)


@router.post("/writing/prompts/add")
def add_writing_prompt(
    request: AddWritingPromptRequest,
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    return admin_content_service.add_writing_prompt(db, request.section, request.content, request.level)


# ==========================================
# 4. Listening Ingestion (Parts 1 - 4)
# ==========================================
@router.get("/listening/stats")
def get_listening_stats(
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    return admin_content_service.get_listening_stats(db)


@router.post("/listening/part/{part_number}/add")
async def add_listening_exercise(
    part_number: int,
    request: AddListeningExerciseRequest,
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    if not (1 <= part_number <= 4):
        raise HTTPException(status_code=400, detail="Part number must be between 1 and 4")
    res = admin_content_service.add_listening_exercise(db, part_number, request.content, request.level)
    audio_res = await exam_service.generate_audio_for_listening_exercise(db, res["id"])
    return {
        **res,
        "generated_files": audio_res.get("generated_files", []),
    }


@router.post("/audio/generate-missing")
async def generate_missing_exercise_audios(
    request: GenerateMissingAudioRequest,
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    """
    Generates missing MP3 audio files for all stored exercises matching the
    specified section and part (e.g., section='listening', part=1).
    """
    return await exam_service.generate_missing_audio_for_section(
        db=db,
        section=request.section,
        part=request.part,
        limit=request.limit,
        language=request.language,
    )


# ==========================================
# 5. Speaking Ingestion & Interactive Pending Images
# ==========================================
@router.get("/speaking/part2/pending-images")
def get_speaking_part2_pending_images(
    limit: int = Query(default=4, ge=1, le=20),
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    """
    Interactive flow requested by user:
    Returns up to 4 exercises that have prompts but are missing photos.
    """
    return admin_content_service.get_speaking_part2_pending_images(db, limit=limit)


@router.post("/speaking/part2/upload-images")
def upload_speaking_part2_images(
    request: UploadSpeakingImagesRequest,
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    """
    Saves image1_url and image2_url for a Speaking Part 2 exercise and returns remaining count.
    """
    return admin_content_service.upload_speaking_part2_images(
        db, request.exercise_id, request.image1_url, request.image2_url
    )


@router.post("/speaking/create")
def create_speaking_exercise(
    request: CreateSpeakingExerciseRequest,
    db: Session = Depends(get_db),
    _auth: bool = Depends(verify_admin)
):
    return admin_content_service.create_speaking_exercise(
        db=db,
        part=request.part,
        prompt=request.prompt,
        image1_url=request.image1_url,
        image2_url=request.image2_url,
        options=request.options,
        discussion_q=request.discussion_q
    )
