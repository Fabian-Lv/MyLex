from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ExerciseResponse(BaseModel):
    id: str
    topic: str
    dynamic: str
    instruction: str
    word_name: Optional[str] = None
    word_id: Optional[int] = None
    context_sentence: Optional[str] = None
    sentence_parts: Optional[List[str]] = None
    options: Optional[List[str]] = None
    pairs: Optional[List[Dict[str, str]]] = None
    words: Optional[List[str]] = None
    expected_answer: str
    validation_type: str
    explanation: Optional[str] = None

class GenerateExercisesRequest(BaseModel):
    list_ids: Optional[List[int]] = []
    topic_ids: List[str]
    language: str = "en"
    mode: str = "no_ai"

class GenerateExercisesResponse(BaseModel):
    exercises: List[ExerciseResponse]

class RecordGrammarResultRequest(BaseModel):
    exercise_id: str
    topic: str
    dynamic: str
    is_correct: bool
    user_input: Optional[str] = None
    expected_answer: str
    word_name: Optional[str] = None
    context_sentence: Optional[str] = None
    sentence_parts: Optional[List[str]] = None
    options: Optional[List[str]] = None
    instruction: Optional[str] = None
