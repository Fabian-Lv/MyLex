from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

from app.schemas.roadmap_schema import TopicConcept, CommonMistake


class AddReadingExerciseRequest(BaseModel):
    content: Dict[str, Any]
    level: str = "B2"


class AddWritingPromptRequest(BaseModel):
    section: str = "writing_part1"  # writing_part1, writing_part2
    content: Dict[str, Any]
    level: str = "B2"


class AddListeningExerciseRequest(BaseModel):
    content: Dict[str, Any]
    level: str = "B2"


class UploadSpeakingImagesRequest(BaseModel):
    exercise_id: int
    image1_url: str
    image2_url: str


class CreateSpeakingExerciseRequest(BaseModel):
    part: int
    prompt: str
    image1_url: Optional[str] = None
    image2_url: Optional[str] = None
    options: Optional[List[str]] = None
    discussion_q: Optional[List[str]] = None


class GenerateMissingAudioRequest(BaseModel):
    section: str = Field(..., description="Exam section name, e.g. 'listening'")
    part: int = Field(..., ge=1, le=4, description="Part number (1-4 for listening)")
    limit: Optional[int] = Field(default=None, ge=1, le=100)
    language: str = Field(default="en", description="Target language code, e.g. 'en'")


class AddGrammarTheoryRequest(BaseModel):
    topic_slug: str = Field(..., min_length=1, max_length=100, pattern=r"^[a-z0-9_-]+$")
    title: str
    order_index: Optional[int] = None
    level_range: str = "B2"
    summary: str = ""
    concepts: List[TopicConcept] = []
    common_mistakes: List[CommonMistake] = []
    only_if_missing: bool = True
