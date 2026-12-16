from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class UseOfEnglishGenerateRequest(BaseModel):
    """
    Request to generate personalized Use of English exercises using:
    - User vocabulary words
    - User's previous error history (words & traps)
    - Shared grammar traps database (collocations, prepositions, transformations, false friends)
    """
    list_ids: Optional[List[int]] = []
    level: str = "B1"  # A1, A2, B1, B2, C1, C2
    language: str = "en"
    focus_categories: Optional[List[str]] = [
        "transformation", "preposition", "collocation", "phrasal_verb", "false_friend"
    ]
    exercise_count: int = Field(default=5, ge=1, le=10)
    ai_language: str = "es"


class UseOfEnglishValidateItem(BaseModel):
    exercise_id: str
    word_id: Optional[int] = None
    trap_id: Optional[int] = None
    target_answer: str
    user_answer: str
    exercise_type: str


class UseOfEnglishValidateRequest(BaseModel):
    answers: List[UseOfEnglishValidateItem]
    ai_language: str = "es"


class EvaluatedExerciseResult(BaseModel):
    exercise_id: str
    word_id: Optional[int] = None
    trap_id: Optional[int] = None
    is_correct: bool
    user_answer: str
    expected_answer: str
    explanation: str
    error_category: Optional[str] = None


class UseOfEnglishValidateResponse(BaseModel):
    status: bool = True
    score: int  # 0 to 100
    correct_count: int
    total_count: int
    results: List[EvaluatedExerciseResult]
    stats_updated: bool = True


# --- Analytics Schemas ---

class WordErrorStatItem(BaseModel):
    word_id: int
    word_name: str
    meaning: Optional[str] = None
    times_tested: int
    times_failed: int
    error_rate: float
    consecutive_correct: int
    last_practiced_at: Optional[Any] = None


class TrapErrorStatItem(BaseModel):
    trap_id: int
    category: str
    level: str
    trap_prompt: str
    correct_answer: str
    times_tested: int
    times_failed: int
    error_rate: float
    last_practiced_at: Optional[Any] = None


class AdvancedAnalyticsResponse(BaseModel):
    total_words_tracked: int
    total_mistakes_logged: int
    average_error_rate: float
    top_failed_words: List[WordErrorStatItem]
    words_due_for_review: List[WordErrorStatItem]  # Words tested > 7 days ago
    troublesome_traps: List[TrapErrorStatItem]
    recent_errors: List[Dict[str, Any]]

