from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.exam_schema import (
    ReadingExerciseResponse, SubmitReadingRequest, SubmitReadingResponse,
    WritingFcePromptResponse, SubmitWritingFceRequest, WritingFceFeedbackResponse,
    ListeningExerciseResponse, SubmitListeningRequest, SubmitListeningResponse, MarkDifficultWordsRequest,
    GenerateExamAudioRequest,
    SpeakingExerciseResponse, AnalyzeSpeakingRequest, SpeakingAnalysisResponse,
    PartnerTurnRequest, PartnerTurnResponse
)
from app.services.exam.exam_service import exam_service


router = APIRouter()


# ==========================================
# 1. Reading & Use of English (Parts 1 - 7)
# ==========================================
@router.get("/reading/part/{part_number}", response_model=ReadingExerciseResponse)
async def get_reading_exercise(
    part_number: int,
    mode: str = Query(default="bank", pattern="^(bank|ai|errors)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Fetch a Cambridge B2 First Reading & Use of English exercise.
    Mode: 'bank' (from curated DB bank) or 'ai' (personalized from vocabulary & errors).
    """
    if not (1 <= part_number <= 7):
        raise HTTPException(status_code=400, detail="Part number must be between 1 and 7")

    return await exam_service.get_reading_exercise(db, current_user.id, part_number, mode)


@router.post("/reading/part/{part_number}/submit", response_model=SubmitReadingResponse)
def submit_reading_exercise(
    part_number: int,
    request: SubmitReadingRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submit and score Reading & Use of English answers.
    Incorrect answers are automatically logged into the student's ErrorLog for spaced repetition.
    """
    request.part = part_number
    return exam_service.submit_reading_exercise(db, current_user.id, request)


# ==========================================
# 2. Writing FCE (Parts 1 & 2)
# ==========================================
@router.get("/writing/prompt", response_model=WritingFcePromptResponse)
async def get_writing_prompt(
    part: int = Query(default=1, ge=1, le=2),
    format_type: str = Query(default="essay"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns an official Cambridge B2 Writing prompt (Part 1 Essay or Part 2 Choice),
    including 3 randomized words from the student's vocabulary that must be included.
    """
    return await exam_service.get_writing_fce_prompt(db, current_user.id, part, format_type)


@router.post("/writing/evaluate", response_model=WritingFceFeedbackResponse)
async def evaluate_writing(
    request: SubmitWritingFceRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Evaluates student writing against the official 4 Cambridge criteria
    (Content, Communicative Achievement, Organisation, Language).
    Grammar/lexical mistakes are stored in ErrorLog.
    """
    return await exam_service.evaluate_writing_fce(db, current_user.id, request)


# ==========================================
# 3. Listening Paper (Parts 1 - 4)
# ==========================================
@router.get("/listening/part/{part_number}", response_model=ListeningExerciseResponse)
async def get_listening_exercise(
    part_number: int,
    mode: str = Query(default="bank", pattern="^(bank|ai|errors)$"),
    progressive: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Fetch a Cambridge B2 First Listening exercise (Parts 1 to 4).
    The exercise includes full audio transcript for TTS playback (played maximum 2 times by the student).
    When mode='ai' and progressive=True on Parts 1 or 3, generates only the first item & voice immediately.
    """
    if not (1 <= part_number <= 4):
        raise HTTPException(status_code=400, detail="Listening part number must be between 1 and 4")

    return await exam_service.get_listening_exercise(
        db, current_user.id, part_number, mode, progressive=progressive
    )


@router.post("/listening/{exercise_id}/generate-remaining", response_model=ListeningExerciseResponse)
async def generate_remaining_listening_items(
    exercise_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Silently generates the remaining items and their AI voices for a progressive AI listening exercise.
    """
    return await exam_service.generate_remaining_listening_items(db, current_user.id, exercise_id)


@router.post("/listening/part/{part_number}/submit", response_model=SubmitListeningResponse)
def submit_listening_exercise(
    part_number: int,
    request: SubmitListeningRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submits listening answers, logs incorrect responses, saves any marked difficult words,
    and returns full transcript for comprehensive review.
    """
    request.part = part_number
    return exam_service.submit_listening_exercise(db, current_user.id, request)


@router.post("/listening/{exercise_id}/generate-audio")
async def generate_listening_exercise_audio(
    exercise_id: int,
    request: GenerateExamAudioRequest = GenerateExamAudioRequest(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generates and stores MP3 audio files in `data/exam_audio/<language>/` for a specific Listening exercise
    so future playbacks serve static audio without invoking live TTS.
    """
    return await exam_service.generate_audio_for_listening_exercise(
        db, exercise_id, voice=request.voice, language=request.language
    )


@router.post("/listening/mark-difficult-words")
def mark_listening_difficult_words(
    request: MarkDifficultWordsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Allows the student to click words or phrases from the revealed listening script
    that were difficult to understand auditively, saving them to their spaced repetition error profile.
    """
    return exam_service.mark_difficult_words(db, current_user.id, request.words, request.source)


# ==========================================
# 4. Speaking AI Feedback & Companion Turn
# ==========================================
@router.get("/speaking/prompt", response_model=SpeakingExerciseResponse)
async def get_speaking_prompt(
    part: int = Query(default=1, ge=1, le=4),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Returns a Cambridge B2 Speaking prompt from the JSON exercise bank (Parts 1 to 4).
    """
    return await exam_service.get_speaking_prompt(db, current_user.id, part)


@router.post("/speaking/analyze", response_model=SpeakingAnalysisResponse)
async def analyze_speaking(
    request: AnalyzeSpeakingRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Analyzes spoken English transcribed via Whisper.
    Provides Spanish phonetic transcription for mispronounced words (e.g. 'homework' -> 'jomguork'),
    grammar correction, and hesitation rescue phrases if blocked.
    """
    return await exam_service.analyze_speaking(db, current_user.id, request)


@router.post("/speaking/partner-turn", response_model=PartnerTurnResponse)
async def partner_turn(
    request: PartnerTurnRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Simulates a fellow Cambridge B2 speaking candidate for collaborative tasks (Parts 3 & 4),
    providing natural turns and weaving in adaptive vocabulary/error words.
    """
    return await exam_service.get_partner_turn(db, current_user.id, request)
