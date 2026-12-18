from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any


# ==========================================
# Reading & Use of English Schemas
# ==========================================

class ReadingGapItem(BaseModel):
    number: int
    options: Optional[List[str]] = None  # For Part 1 (A, B, C, D)
    root: Optional[str] = None           # For Part 3 (root word in capital letters)
    answer: Optional[str] = None         # Hidden on exercise fetch, revealed on submit
    explanation: Optional[str] = None


class KeyWordTransformationPair(BaseModel):
    index: int
    original: str
    keyword: str
    prompt: str                          # e.g., "It is three years ________ Paris."
    answer: Optional[str] = None         # Hidden on exercise fetch
    explanation: Optional[str] = None


class ReadingMultipleChoiceQuestion(BaseModel):
    number: int
    question: str
    options: List[str]                   # A, B, C, D
    answer: Optional[str] = None
    explanation: Optional[str] = None


class GappedSentenceItem(BaseModel):
    letter: str                          # A to G (7 sentences, 6 needed, 1 extra)
    sentence: str


class MultipleMatchingStatement(BaseModel):
    number: int                          # 1 to 10
    statement: str
    section_answer: Optional[str] = None # A, B, C, or D


class ReadingExerciseResponse(BaseModel):
    id: Optional[int] = None
    section: str                         # e.g., 'reading_part1' ... 'reading_part7'
    part: int
    mode: str                            # 'bank' | 'ai'
    title: Optional[str] = None
    text: Optional[str] = None           # Text with (1), (2), etc.
    text_sections: Optional[Dict[str, str]] = None  # For Part 7 (A, B, C, D texts)
    gaps: Optional[List[Dict[str, Any]]] = None     # For Parts 1, 2, 3
    pairs: Optional[List[Dict[str, Any]]] = None    # For Part 4
    questions: Optional[List[Dict[str, Any]]] = None # For Part 5
    sentences: Optional[List[Dict[str, Any]]] = None # For Part 6
    statements: Optional[List[Dict[str, Any]]] = None # For Part 7


class SubmitReadingRequest(BaseModel):
    part: int
    mode: str = "bank"                   # 'bank' | 'ai'
    exercise_id: Optional[int] = None
    content_cache: Optional[Dict[str, Any]] = None  # In AI mode, original content passed back
    answers: Dict[str, str]              # e.g., {"1": "A", "2": "in"} or {"pair_0": "since I last visited"}


class ReadingResultDetail(BaseModel):
    item_id: str
    user_answer: str
    correct_answer: str
    is_correct: bool
    explanation: Optional[str] = None


class SubmitReadingResponse(BaseModel):
    score: int
    total: int
    percentage: float
    results: List[ReadingResultDetail]


# ==========================================
# Writing FCE Schemas
# ==========================================

class WritingFcePromptResponse(BaseModel):
    exercise_id: Optional[str] = None
    part: int                            # 1 (Essay) or 2 (Choice)
    format_type: str                     # essay, article, email, review, report
    title: str
    topic_prompt: str
    required_points: List[str]           # 2 fixed ideas for Essay, or guide points
    user_random_words: List[str] = []    # 3 random words from user's vocabulary to include


class SubmitWritingFceRequest(BaseModel):
    exercise_id: Optional[str] = None
    part: int
    format_type: str
    prompt: str
    text: str
    target_words: List[str] = []


class WritingFceFeedbackResponse(BaseModel):
    word_count: int
    word_count_valid: bool               # 140 - 190 words
    target_words_used: List[str]
    missed_target_words: List[str] = []
    scores: Dict[str, int]               # Content, CommunicativeAchievement, Organisation, Language (1-5 each)
    total_score: int                     # Out of 20
    feedback_summary: str
    corrected_text: Optional[str] = ""
    corrections: List[Dict[str, str]]    # [{original, correction, explanation}]
    strengths: List[str]
    areas_for_improvement: List[str]


# ==========================================
# Listening Schemas
# ==========================================

class ListeningExerciseResponse(BaseModel):
    id: Optional[int] = None
    part: int
    title: str
    instructions: str
    mode: str = "bank"
    audio_text: Optional[str] = None         # For Parts 2 & 4 full script to play with TTS
    audio_url: Optional[str] = None          # Pre-generated static MP3 URL when available
    voice_gender: Optional[str] = None       # "male" | "female" for Parts 2 & 4
    extracts: Optional[List[Dict[str, Any]]] = None  # For Part 1 (8 extracts)
    gaps: Optional[List[Dict[str, Any]]] = None      # For Part 2 (10 sentence gaps)
    speakers: Optional[List[Dict[str, Any]]] = None  # For Part 3 (5 speakers)
    statements: Optional[List[Dict[str, Any]]] = None # For Part 3 (8 statements A-H)
    questions: Optional[List[Dict[str, Any]]] = None  # For Part 4 (7 questions)
    script: Optional[str] = None             # Hidden until submit
    is_partial: bool = False                 # True when only first item is generated initially
    expected_total: Optional[int] = None     # Expected total items (e.g. 8 for Part 1, 5 for Part 3)


class GenerateExamAudioRequest(BaseModel):
    voice: str = "alloy"
    language: str = "en"


class SubmitListeningRequest(BaseModel):
    part: int
    exercise_id: Optional[int] = None
    content_cache: Optional[Dict[str, Any]] = None
    answers: Dict[str, str]
    difficult_words: List[str] = []          # Words marked difficult to hear by user


class MarkDifficultWordsRequest(BaseModel):
    words: List[str]
    source: str = "listening"


class SubmitListeningResponse(BaseModel):
    score: int
    total: int
    percentage: float
    results: List[Dict[str, Any]]
    script: str                              # Full transcript revealed for review
    results: List[Dict[str, Any]]
    script: str                          # Full transcript revealed for review


# ==========================================
# Speaking Schemas
# ==========================================

class SpeakingExerciseResponse(BaseModel):
    id: Optional[int] = None
    exercise_id: Optional[str] = None
    part: int
    prompt: str
    image1_url: Optional[str] = None     # For Part 2
    image2_url: Optional[str] = None     # For Part 2
    options: Optional[List[str]] = None  # For Part 3
    discussion_q: Optional[List[str]] = None # For Part 4
    decision_question: Optional[str] = None
    voice_gender: Optional[str] = None
    voice: Optional[str] = None
    partner_audio_url: Optional[str] = None


class AnalyzeSpeakingRequest(BaseModel):
    exercise_id: Optional[str] = None
    part: int
    prompt: str
    transcription: str


class PronunciationTip(BaseModel):
    word: str
    user_spoken: Optional[str] = ""       # How the candidate said it wrong
    spanish_phonetic: str                # e.g., 'homework' -> 'jomguork'
    feedback: str


class SpeakingAnalysisResponse(BaseModel):
    part: int
    transcription: str
    grammar_feedback: List[Dict[str, str]]
    pronunciation_tips: List[PronunciationTip]
    vocabulary_and_fluency: str
    score_estimate: int                  # 1 - 5 scale
    what_to_say_if_blocked: List[str]    # Bridge / hesitation phrases


class PartnerTurnRequest(BaseModel):
    topic: str
    options: List[str] = []
    discussed_options: List[str] = []
    is_final_turn: bool = False
    conversation_history: List[Dict[str, Any]] = []


class PartnerTurnResponse(BaseModel):
    partner_response: str
    covered_options: List[str] = []
