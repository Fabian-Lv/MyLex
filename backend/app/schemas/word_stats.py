from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime


# ─── WordStats Schemas ───────────────────────────────────────────────

class WordStatsResponse(BaseModel):
    id: int
    user_id: str
    word_id: int
    times_tested: int
    times_failed: int
    error_rate: float
    consecutive_correct: int
    last_practiced_at: Optional[datetime] = None
    word_name: Optional[str] = None  # populated in service layer

    model_config = ConfigDict(from_attributes=True)


class WordStatsUpdate(BaseModel):
    """Sent after an exercise to record a test result for a word."""
    word_id: int
    is_correct: bool
    source_exercise: str  # 'writing', 'use_of_english', 'chat', 'pronunciation', etc.
    error_category: Optional[str] = None   # 'grammar', 'spelling', 'preposition', etc.
    user_input: Optional[str] = None
    correct_answer: Optional[str] = None
    explanation: Optional[str] = None


class BulkStatsUpdate(BaseModel):
    """Batch of test results from a single exercise session (e.g. a writing correction)."""
    items: List[WordStatsUpdate]


# ─── GrammarTrap Schemas ─────────────────────────────────────────────

class GrammarTrapCreate(BaseModel):
    category: str
    level: str
    language: str = "en"
    trap_prompt: str
    correct_answer: str
    common_mistakes: List[str] = []
    explanation: str
    base_form: Optional[str] = None
    target_form: Optional[str] = None
    transformation_type: Optional[str] = None


class GrammarTrapResponse(BaseModel):
    id: int
    category: str
    level: str
    language: str
    trap_prompt: str
    correct_answer: str
    common_mistakes: List[str]
    explanation: str
    base_form: Optional[str] = None
    target_form: Optional[str] = None
    transformation_type: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class TrapStatsResponse(BaseModel):
    id: int
    user_id: str
    trap_id: int
    times_tested: int
    times_failed: int
    error_rate: float
    consecutive_correct: int
    last_practiced_at: Optional[datetime] = None
    trap: Optional[GrammarTrapResponse] = None

    model_config = ConfigDict(from_attributes=True)


class TrapStatsUpdate(BaseModel):
    """Record a test result for a grammar trap."""
    trap_id: int
    is_correct: bool
    source_exercise: str
    error_category: Optional[str] = None
    user_input: Optional[str] = None
    correct_answer: Optional[str] = None
    explanation: Optional[str] = None


class BulkTrapStatsUpdate(BaseModel):
    items: List[TrapStatsUpdate]


class TrapWithUserStatsResponse(BaseModel):
    id: int
    category: str
    level: str
    language: str
    trap_prompt: str
    correct_answer: str
    common_mistakes: List[str]
    explanation: str
    base_form: Optional[str] = None
    target_form: Optional[str] = None
    transformation_type: Optional[str] = None
    times_tested: int = 0
    times_failed: int = 0
    error_rate: float = 0.0
    consecutive_correct: int = 0
    last_practiced_at: Optional[datetime] = None
    is_mastered: bool = False

    model_config = ConfigDict(from_attributes=True)


# ─── Prioritized Word Selection ──────────────────────────────────────

class PrioritizedWordResponse(BaseModel):
    """A word selected by the 40/30/30 algorithm, annotated with its priority bucket."""
    word_id: int
    word_name: str
    meaning: Optional[str] = None
    examples: Optional[List[str]] = []
    priority_bucket: str  # 'unused', 'not_recent', 'high_error'
    times_tested: int = 0
    times_failed: int = 0
    error_rate: float = 0.0
    last_practiced_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class PrioritizedTrapResponse(BaseModel):
    """A grammar trap selected for injection into the exercise."""
    trap_id: int
    category: str
    level: str
    trap_prompt: str
    correct_answer: str
    common_mistakes: List[str]
    explanation: str
    times_tested: int = 0
    error_rate: float = 0.0

    model_config = ConfigDict(from_attributes=True)


class PrioritizedSelectionResponse(BaseModel):
    """Combined response: prioritized words from user lists + grammar traps."""
    words: List[PrioritizedWordResponse]
    traps: List[PrioritizedTrapResponse]
    total_words: int
    total_traps: int
    distribution: dict  # {"unused": N, "not_recent": N, "high_error": N}


# ─── Error Log Schemas ───────────────────────────────────────────────

class ErrorLogResponse(BaseModel):
    id: int
    user_id: str
    word_id: Optional[int] = None
    trap_id: Optional[int] = None
    error_type: Optional[str] = "word"
    word_name: Optional[str] = None
    source_exercise: str
    error_category: str
    user_input: Optional[str] = None
    correct_answer: Optional[str] = None
    explanation: Optional[str] = None
    exercise_data: Optional[Dict[str, Any]] = None
    is_resolved: bool = False
    times_practiced: int = 0
    resolved_at: Optional[datetime] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ErrorLogCreate(BaseModel):
    word_id: Optional[int] = None
    trap_id: Optional[int] = None
    error_type: Optional[str] = "word"
    word_name: Optional[str] = None
    source_exercise: str
    error_category: str = "general"
    user_input: Optional[str] = None
    correct_answer: Optional[str] = None
    explanation: Optional[str] = None
    exercise_data: Optional[Dict[str, Any]] = None


class LogWordLookupRequest(BaseModel):
    word: str
    source: str = "dictionary"  # 'dictionary', 'pronunciation', 'writing', 'listening'


class RecoveryDataResponse(BaseModel):
    mode: str  # 'ai' | 'same_menu'
    source_exercise: Optional[str] = None
    words: List[str] = []
    exercises: List[Dict[str, Any]] = []
    total_found: int = 0


class TrapsSummaryResponse(BaseModel):
    total: int = 0
    tested: int = 0
    mastered: int = 0
    failed_total: int = 0
    tested_total: int = 0
    failed_traps_count: int = 0
    accuracy: int = 0


class BulkWordStatsResponse(BaseModel):
    status: bool
    processed_items: int


class LogWordLookupResponse(BaseModel):
    status: bool
    logged_word: Optional[str] = None
    source: Optional[str] = None
    message: Optional[str] = None


class ErrorsAnalyticsResponse(BaseModel):
    summary: Dict[str, int]
    items: List[Dict[str, Any]]


class SeedTrapsResponse(BaseModel):
    status: bool
    seeded_count: Optional[int] = None
    message: Optional[str] = None

