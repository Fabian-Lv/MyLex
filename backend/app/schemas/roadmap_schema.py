from pydantic import BaseModel, Field
from typing import List, Optional, Any, Dict, Union
from datetime import datetime


class RuleItem(BaseModel):
    word: str
    rule: str
    examples: List[Any] = []


class TopicConcept(BaseModel):
    concept: str
    content: str
    rules: List[Union[RuleItem, str]] = []
    examples: List[Dict[str, str]] = []


class TopicSection(BaseModel):
    heading: str
    description: str
    rules: List[Union[RuleItem, str]] = []
    examples: List[Dict[str, str]] = []


class CommonMistake(BaseModel):
    mistake: str
    correction: str
    why: str


class TopicTheoryResponse(BaseModel):
    topic_slug: str
    title: str
    order_index: int
    level_range: str
    summary: str
    concepts: List[TopicConcept] = []
    sections: Optional[List[TopicSection]] = []
    common_mistakes: List[CommonMistake] = []
    audio_manifest: Dict[str, str] = Field(default_factory=dict)


class TopicStatusItem(BaseModel):
    topic_slug: str
    title: str
    order_index: int
    level_range: str
    summary: str
    status: str  # locked, in_progress, mastered
    exercises_done: int = 0
    practice_done: int = 0
    mastery_score: float = 0.0


class RoadmapOverviewResponse(BaseModel):
    topics: List[TopicStatusItem]
    overall_progress: float = 0.0


class QuestionItemOut(BaseModel):
    id: int
    topic_slug: str
    question_type: str
    level: str
    stem: str
    options: Optional[List[str]] = None
    hint: Optional[str] = None


class QuestionsListResponse(BaseModel):
    topic_slug: str
    mode: str  # study or practice
    total: int
    questions: List[QuestionItemOut]


class AnswerSubmission(BaseModel):
    question_id: int
    user_answer: str


class SubmitPracticeRequest(BaseModel):
    answers: List[AnswerSubmission]


class AnswerResultDetail(BaseModel):
    question_id: int
    stem: str
    user_answer: str
    correct_answer: str
    is_correct: bool
    explanation: Optional[str] = None


class SubmitPracticeResponse(BaseModel):
    score: int
    total: int
    percentage: float
    mastery_score: float
    new_status: str
    results: List[AnswerResultDetail]


class UpdateTopicProgressRequest(BaseModel):
    status: Optional[str] = None
    exercises_done_delta: Optional[int] = 0


class AdminCreateQuestionItem(BaseModel):
    topic_slug: str
    question_type: str = Field(..., description="multiple_choice, open_cloze, word_formation, key_word_transformation, multiple_matching")
    level: str = "B2"
    stem: str
    options: Optional[List[str]] = None
    correct_answer: str
    explanation: Optional[str] = None
    hint: Optional[str] = None


class AdminAddQuestionsRequest(BaseModel):
    questions: List[AdminCreateQuestionItem]
