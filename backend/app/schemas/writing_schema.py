from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class DocumentBase(BaseModel):
    title: str
    content: Optional[str] = ""
    target_language: str = "en"

class DocumentCreate(DocumentBase):
    pass

class DocumentUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    target_language: Optional[str] = None

class DocumentResponse(DocumentBase):
    id: int
    user_id: str
    created_at: datetime
    updated_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)

class HowToSayRequest(BaseModel):
    text: str
    source_language: str
    target_language: str
    use_ai: bool = True


class DeleteDocumentResponse(BaseModel):
    status: bool
    message: str


class HowToSayVariation(BaseModel):
    nuance: Optional[str] = None
    translation: str
    explanation: Optional[str] = None
    example: Optional[str] = None


class HowToSayResponse(BaseModel):
    status: bool
    variations: Optional[list[HowToSayVariation]] = None
    message: Optional[str] = None
