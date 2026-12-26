from sqlalchemy import Column, String, Integer, DateTime, Boolean, ForeignKey, Table, UniqueConstraint, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from app.core.database import Base
from enum import Enum

class PrivacyLevel(str, Enum):
    PRIVATE = "private"
    FRIENDS = "friends"
    PUBLIC = "public"

# Many-to-Many association table for Lists and Words
list_word_association = Table(
    "list_word_association",
    Base.metadata,
    Column("list_id", Integer, ForeignKey("vocabulary_lists.id", ondelete="CASCADE"), primary_key=True),
    Column("word_id", Integer, ForeignKey("words.id", ondelete="CASCADE"), primary_key=True)
)

class VocabularyList(Base):
    __tablename__ = "vocabulary_lists"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    privacy = Column(String, nullable=False, default="public") # public, private, friends
    language = Column(String, nullable=False, default="English")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", backref="vocabulary_lists")
    words = relationship("Word", secondary=list_word_association, back_populates="lists")


class Word(Base):
    __tablename__ = "words"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    name = Column(String, nullable=False, index=True)
    past = Column(String, nullable=True)
    gerund = Column(String, nullable=True)
    participle = Column(String, nullable=True)
    meaning = Column(String, nullable=True)
    
    word_types = Column(JSON().with_variant(ARRAY(String), "postgresql"), nullable=True, default=[])
    examples = Column(JSON().with_variant(ARRAY(String), "postgresql"), nullable=True, default=[])
    grammar = Column(JSON().with_variant(JSONB, "postgresql"), nullable=True, default={})
    
    image = Column(String, nullable=True)
    pixabay_id = Column(Integer, nullable=True)
    image_page_url = Column(String, nullable=True)
    synonyms = Column(String, nullable=True)
    antonyms = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", backref="words")
    lists = relationship("VocabularyList", secondary=list_word_association, back_populates="words")
    progress = relationship("WordProgress", back_populates="word", cascade="all, delete-orphan")


class WordProgress(Base):

    __tablename__ = "word_progress"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    word_id = Column(Integer, ForeignKey("words.id", ondelete="CASCADE"), nullable=False)
    game = Column(String, nullable=False)  # 'random', 'hangman', etc.
    difficulty = Column(String, nullable=True)  # 'easy', 'normal', 'hard', 'ultrahard'
    is_correct = Column(Boolean, nullable=True)  # for non-random games
    reviewed_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        UniqueConstraint("user_id", "word_id", "game", name="uq_user_word_game"),
    )

    user = relationship("User", backref="word_progress")
    word = relationship("Word", back_populates="progress")

class CachedDictionaryWord(Base):
    __tablename__ = "cached_dictionary_words"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    word = Column(String, index=True, nullable=False)
    language = Column(String, nullable=False)
    target_language = Column(String, nullable=False)
    response_json = Column(JSON().with_variant(ARRAY(String), "postgresql") if False else JSON, nullable=False) # fallback if needed, but standard JSON is fine
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    __table_args__ = (
        UniqueConstraint("word", "language", "target_language", name="uq_cached_word"),
    )
