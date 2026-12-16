import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Request
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.limiter import limiter
from app.models.user import User
from app.schemas.chat import (
    PronunciationHelpRequest,
    TextToSpeechAIRequest,
    TranscribeAudioResponse,
    TextToSpeechAIResponse,
)
from app.services.core.ai_service import AIService
from app.prompts.ai_prompts import get_pronunciation_prompt, get_pronunciation_system_prompt

router = APIRouter()


@router.post("/transcribe", response_model=TranscribeAudioResponse)
@limiter.limit("20/minute")
async def transcribe_audio_message(
    request: Request,
    file: UploadFile = File(...),
    language: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Transcribes user's spoken audio directly using OpenAI Whisper API.
    """
    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio file")
    if len(audio_bytes) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Audio file too large (max 15 MB)")

    ai_svc = AIService()
    text = await ai_svc.transcribe_audio(
        audio_bytes=audio_bytes,
        filename=file.filename or "audio.webm",
        language=language
    )
    return {"text": text}


@router.post("/tts/synthesize", response_model=TextToSpeechAIResponse)
@limiter.limit("25/minute")
async def synthesize_neural_speech(
    request: Request,
    data: TextToSpeechAIRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Synthesizes neural AI speech using OpenAI TTS.
    """
    from app.services.core.usage_service import check_and_increment_limit
    check_and_increment_limit(db, current_user, "daily_ai_tts")

    ai_svc = AIService()
    return await ai_svc.synthesize_speech_ai(
        text=data.text,
        voice_gender=data.voice_gender,
        voice_personality=data.voice_personality,
        voice=data.voice,
    )


@router.post("/pronunciation-help")
@limiter.limit("10/minute")
async def get_pronunciation_help(
    request: Request,
    payload: PronunciationHelpRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    from app.services.core.usage_service import check_and_increment_limit
    check_and_increment_limit(db, current_user, "daily_ai_pronunciation")

    ai_service = AIService()
    prompt = get_pronunciation_prompt(
        text=payload.text,
        language=payload.language,
        phonetics_style=payload.phonetics_style,
        native_language=payload.native_language
    )
    system_prompt = get_pronunciation_system_prompt()

    try:
        response_str = await ai_service._call_llm(
            prompt=prompt,
            system_prompt=system_prompt,
            json_format=True,
            temp=0.1
        )
        data = json.loads(response_str)
        return {"status": True, "data": data}
    except Exception as e:
        return {"status": False, "message": str(e)}
