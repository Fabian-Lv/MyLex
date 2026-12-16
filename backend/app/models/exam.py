from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, UniqueConstraint, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import JSONB
from app.core.database import Base
from app.models.user import User


class GrammarTopicQuestion(Base):
    """
    Question bank for the Grammar Roadmap (11 topics).
    Supports multiple exercise formats aligned with Cambridge B2 / C1:
    - multiple_choice
    - open_cloze
    - word_formation
    - key_word_transformation
    - multiple_matching
    """
    __tablename__ = "grammar_topic_questions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    topic_slug = Column(String, index=True, nullable=False)
    # e.g., 'verb_tenses', 'modals', 'verb_patterns', 'conditionals', etc.

    question_type = Column(String, index=True, nullable=False)
    # e.g., 'multiple_choice', 'open_cloze', 'word_formation', 'key_word_transformation'

    level = Column(String, default="B2", nullable=False)
    stem = Column(Text, nullable=False)  # The sentence or prompt text with gap(s)
    options = Column(JSON().with_variant(JSONB, "postgresql"), nullable=True)  # List of choices if multiple_choice
    correct_answer = Column(String, nullable=False)
    explanation = Column(Text, nullable=True)
    hint = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())


class UserTopicProgress(Base):
    """
    Tracks user roadmap progress, unlock status, exercises completed,
    and mastery score per grammar topic.
    """
    __tablename__ = "user_topic_progress"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_slug = Column(String, index=True, nullable=False)

    status = Column(String, default="locked", nullable=False)  # locked, in_progress, mastered
    exercises_done = Column(Integer, default=0, nullable=False)
    practice_done = Column(Integer, default=0, nullable=False)
    mastery_score = Column(Float, default=0.0, nullable=False)  # 0.0 to 1.0

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        UniqueConstraint("user_id", "topic_slug", name="uq_user_topic_progress"),
    )

    user = relationship("User")


class ExamExercise(Base):
    """
    Database bank for FCE official exam sections:
    Reading & Use of English (Parts 1-7), Listening (Parts 1-4), Writing prompts (Parts 1-2).
    Content stores the structured JSON for the specific section format.
    """
    __tablename__ = "exam_exercises"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    section = Column(String, index=True, nullable=False)
    # e.g., 'reading_part1', 'reading_part2' ... 'reading_part7'
    #       'listening_part1' ... 'listening_part4'
    #       'writing_part1', 'writing_part2'

    content = Column(JSON().with_variant(JSONB, "postgresql"), nullable=False)
    level = Column(String, default="B2", nullable=False)
    used_count = Column(Integer, default=0, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())


class SpeakingExercise(Base):
    """
    Database bank for Speaking test sections:
    Part 1 (Interview questions)
    Part 2 (Long turn photo comparison)
    Part 3 & 4 (Collaborative task diagram + abstract discussion questions)
    """
    __tablename__ = "speaking_exercises"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    part = Column(Integer, index=True, nullable=False)  # 1, 2, 3, 4
    prompt = Column(Text, nullable=False)

    # For Part 2
    image1_url = Column(String, nullable=True)
    image2_url = Column(String, nullable=True)

    # For Part 3 (central question + 5 perimeter options)
    options = Column(JSON().with_variant(JSONB, "postgresql"), nullable=True)

    # For Part 4 (associated discussion questions)
    discussion_q = Column(JSON().with_variant(JSONB, "postgresql"), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())


class PredefinedExercise(Base):
    """
    Database bank for predefined grammar practice and Use of English exercises
    (previously stored in backend/app/data/predefined_exercises/*.json).
    """
    __tablename__ = "predefined_exercises"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    topic_slug = Column(String, index=True, nullable=False)
    exercise_type = Column(String, index=True, nullable=False)
    language = Column(String, default="en", index=True, nullable=False)
    content = Column(JSON().with_variant(JSONB, "postgresql"), nullable=False)
    level = Column(String, default="B2", nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
