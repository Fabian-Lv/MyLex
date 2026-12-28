from pydantic import BaseModel, Field, ConfigDict, StringConstraints
from typing import Optional, List, Annotated


class PronunciationHelpRequest(BaseModel):
    text: str = Field(..., max_length=2000)
    language: str = Field(..., max_length=50)
    phonetics_style: str = Field(..., max_length=50)
    native_language: str = Field(..., max_length=50)


TTS_MAX_TEXT_LENGTH = 1000


class TextToSpeechAIRequest(BaseModel):
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=TTS_MAX_TEXT_LENGTH)]
    voice_gender: str = Field("female", max_length=20)
    voice_personality: str = Field("warm", max_length=50)
    voice: Optional[str] = Field(None, max_length=20)


class TranscribeAudioResponse(BaseModel):
    text: str


class TextToSpeechAIResponse(BaseModel):
    audio_base64: str
    content_type: str = "audio/mpeg"
    voice: str


class PronunciationHelpResponse(BaseModel):
    phonetics: Optional[str] = None
    syllables: Optional[str] = None
    tips: Optional[str] = None
    similar_words: Optional[List[str]] = None

    model_config = ConfigDict(extra="allow")
