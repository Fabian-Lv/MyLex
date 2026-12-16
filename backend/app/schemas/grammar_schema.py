from pydantic import BaseModel
from typing import List

class GrammarTopicResponse(BaseModel):
    id: str
    title: str
    description: str
    supported_dynamics: List[str]
    theory: str | None = None

class LanguageGrammarTopicsResponse(BaseModel):
    language_code: str
    topics: List[GrammarTopicResponse]
