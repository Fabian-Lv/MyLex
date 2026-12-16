from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class GenerateTranslationTextRequest(BaseModel):
    """
    Request to generate a natural contextual text for the user to translate into target language.
    Uses words prioritized via the 40/30/30 algorithm + grammar traps.
    """
    list_ids: List[int] = Field(..., min_length=1)
    source_language: str = "es"  # Language of the generated prompt (e.g. Spanish text to translate)
    target_language: str = "en"  # Language the user will translate INTO
    level: str = "B1"
    topic: Optional[str] = "daily life, work or social interaction"
    word_count: int = Field(default=6, ge=3, le=12)
    trap_count: int = Field(default=2, ge=0, le=5)
    ai_language: str = "es"


class TargetWordPromptInfo(BaseModel):
    word_id: int
    name: str
    priority_bucket: str  # 'unused', 'not_recent', 'high_error'


class TargetTrapPromptInfo(BaseModel):
    trap_id: int
    category: str
    trap_prompt: str
    correct_answer: str


class GenerateTranslationTextResponse(BaseModel):
    text_to_translate: str
    context_hint: Optional[str] = None
    target_words: List[TargetWordPromptInfo]
    target_traps: List[TargetTrapPromptInfo]
    reference_translation: Optional[str] = None  # Internal reference (optional)
    level: str
    source_language: str
    target_language: str


class DetectedWordUsage(BaseModel):
    word_id: int
    target_term: str
    used_correctly: bool
    user_form: Optional[str] = None
    feedback: Optional[str] = None


class DetectedTrapUsage(BaseModel):
    trap_id: int
    category: str
    target_answer: str
    passed: bool
    user_mistake: Optional[str] = None
    explanation: Optional[str] = None


class WritingCorrectionError(BaseModel):
    word_id: Optional[int] = None
    trap_id: Optional[int] = None
    target_term: str
    user_input: str
    error_category: str  # 'grammar', 'spelling', 'preposition', 'use_of_english', 'false_friend', etc.
    explanation: str
    suggested_correction: str
    is_from_user_list: bool = False


class StructuredWritingCorrectionRequest(BaseModel):
    user_translation: str
    original_text: str
    target_words: List[Dict[str, Any]]  # [{"word_id": 1, "name": "rely"}, ...]
    target_traps: Optional[List[Dict[str, Any]]] = []  # [{"trap_id": 2, "correct_answer": "depend on"}, ...]
    source_language: str = "es"
    target_language: str = "en"
    ai_language: str = "es"


class StructuredWritingCorrectionResponse(BaseModel):
    status: bool = True
    score: int  # 0 to 100
    general_feedback: str
    corrected_text: str
    all_targets_met: bool
    errors: List[WritingCorrectionError]
    word_evaluations: List[DetectedWordUsage]
    trap_evaluations: List[DetectedTrapUsage]
    stats_updated: bool = True

