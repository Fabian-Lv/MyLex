from pydantic import BaseModel, Field, field_validator
from typing import List, Optional

ALLOWED_TRANSLATION_SOURCE_LANGUAGES = {"auto", "en", "es", "fr", "de", "it"}
ALLOWED_TRANSLATION_TARGET_LANGUAGES = {"en", "es", "fr", "de", "it"}


def _normalize_translation_language(value: object, allowed: set[str], default: str = "en") -> str:
    """Return a normalized allowed language code, or fallback to default."""
    if isinstance(value, str):
        normalized = value.strip().lower()
        if normalized in allowed:
            return normalized
    return default

# --- Dictionary Schemas ---

class DictionaryRequest(BaseModel):
    word: str = Field(..., min_length=1, max_length=60, description="Palabra o frase a definir")
    language: str = "en"
    t_lang: str = "en"
    use_ai: bool = False
    context: str = ""
    title: str = ""
    url: str = ""
    ai_language: str = "es"

# --- Grammar Schemas ---

class GrammarRequest(BaseModel):
    text: str = Field(..., min_length=2, max_length=500, description="Frase a analizar")
    language: str = "en"
    ai_language: str = "es"

# --- Corrector / Writing Schemas ---

class CorrectorRequest(BaseModel):
    userText: str = Field(..., max_length=2000)
    targetWords: List[str] = Field([], max_length=20)
    ai_language: str = Field("es", max_length=10)

# --- Translation Schemas ---

class TranslationRequest(BaseModel):
    text: str = Field(..., max_length=2000)
    source: str = Field("auto", max_length=10)
    target: str = Field("en", max_length=10)
    ai_language: str = Field("es", max_length=10)

    @field_validator("source", mode="before")
    @classmethod
    def validate_source_language(cls, value: object) -> str:
        return _normalize_translation_language(value, ALLOWED_TRANSLATION_SOURCE_LANGUAGES)

    @field_validator("target", mode="before")
    @classmethod
    def validate_target_language(cls, value: object) -> str:
        return _normalize_translation_language(value, ALLOWED_TRANSLATION_TARGET_LANGUAGES)

