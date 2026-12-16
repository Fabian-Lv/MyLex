from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, UniqueConstraint, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import JSONB
from app.core.database import Base


class WordStats(Base):
    """
    Cumulative performance statistics for a user's vocabulary word across ALL exercises.
    Unlike WordProgress (which only keeps the last result per game via upsert),
    this accumulates history: total times tested, total failures, error rate, etc.
    """
    __tablename__ = "word_stats"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    word_id = Column(Integer, ForeignKey("words.id", ondelete="CASCADE"), nullable=False, index=True)

    times_tested = Column(Integer, default=0, nullable=False)
    times_failed = Column(Integer, default=0, nullable=False)
    error_rate = Column(Float, default=0.0, nullable=False)  # times_failed / times_tested
    consecutive_correct = Column(Integer, default=0, nullable=False)
    last_practiced_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        UniqueConstraint("user_id", "word_id", name="uq_user_word_stats"),
    )

    user = relationship("User")
    word = relationship("Word")


class GrammarTrap(Base):
    """
    Shared database of grammar traps, use of English patterns, false friends,
    phrasal verbs, collocations, and morphological transformations.
    These are NOT user-specific — they are shared curated resources for all users.
    """
    __tablename__ = "grammar_traps"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    category = Column(String, nullable=False, index=True)
    # Categories: 'false_friend', 'preposition', 'transformation', 'collocation',
    #             'phrasal_verb', 'confusable', 'word_order', 'article_usage'

    level = Column(String, nullable=False, index=True)  # A1, A2, B1, B2, C1, C2
    language = Column(String, nullable=False, default="en")  # Target language

    trap_prompt = Column(String, nullable=False)       # e.g., "depend + [preposition]"
    correct_answer = Column(String, nullable=False)    # e.g., "depend on"
    common_mistakes = Column(JSON().with_variant(JSONB, "postgresql"), default=[], nullable=False)  # ["depend of", "depend from"]
    explanation = Column(Text, nullable=False)

    # For transformations (adjective → adverb, noun → verb, etc.)
    base_form = Column(String, nullable=True)           # e.g., "happy"
    target_form = Column(String, nullable=True)         # e.g., "happily"
    transformation_type = Column(String, nullable=True) # adj_to_adv, noun_to_verb, verb_to_noun, etc.

    created_at = Column(DateTime(timezone=True), server_default=func.now())


class UserTrapStats(Base):
    """
    User's cumulative performance on shared grammar traps.
    Same accumulation pattern as WordStats but for GrammarTrap entries.
    """
    __tablename__ = "user_trap_stats"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    trap_id = Column(Integer, ForeignKey("grammar_traps.id", ondelete="CASCADE"), nullable=False, index=True)

    times_tested = Column(Integer, default=0, nullable=False)
    times_failed = Column(Integer, default=0, nullable=False)
    error_rate = Column(Float, default=0.0, nullable=False)
    consecutive_correct = Column(Integer, default=0, nullable=False)
    last_practiced_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        UniqueConstraint("user_id", "trap_id", name="uq_user_trap_stats"),
    )

    user = relationship("User")
    trap = relationship("GrammarTrap")


class ErrorLog(Base):
    """
    Individual error event log. Records mistakes made by a user in any exercise,
    as well as words looked up in dictionary/pronunciation or marked in listening.
    """
    __tablename__ = "error_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    # Either a vocabulary word OR a grammar trap (one of them will be set)
    word_id = Column(Integer, ForeignKey("words.id", ondelete="SET NULL"), nullable=True)
    trap_id = Column(Integer, ForeignKey("grammar_traps.id", ondelete="SET NULL"), nullable=True)

    # Classification: 'word' (for misspelled/searched/marked words) vs 'exercise' (for full exercise items)
    error_type = Column(String, nullable=True, default="word")

    # Word string (when searched in dictionary/pronunciation, marked in listening, or misspelled in writing)
    word_name = Column(String, nullable=True)

    source_exercise = Column(String, nullable=False)
    # Sources: 'writing', 'dictionary', 'pronunciation', 'listening', 'reading_part1', 'grammar_traps', etc.

    error_category = Column(String, nullable=False, default="general")
    # Categories: 'grammar', 'spelling', 'preposition', 'false_friend', etc.

    user_input = Column(Text, nullable=True)       # What the user wrote/said/searched
    correct_answer = Column(Text, nullable=True)   # Target answer/correction

    # Optional/omitted as requested ("sin la descripcion")
    explanation = Column(Text, nullable=True)

    # Full exercise payload for replaying in the same menu ("si es el mismo menu... se da todo el ejercicio")
    exercise_data = Column(JSON().with_variant(JSONB, "postgresql"), nullable=True)

    is_resolved = Column(Boolean, default=False, nullable=False, server_default="false")
    times_practiced = Column(Integer, default=0, nullable=False, server_default="0")
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")
    word = relationship("Word")
    trap = relationship("GrammarTrap")


class UserExerciseHistory(Base):
    """
    Tracks every exercise completed by a user across all exercise types
    (grammar_practice, grammar_roadmap, reading_part1..7, listening_part1..4, etc.)
    to prevent repeating already-completed exercises and power 40/30/30 recommendations.
    """
    __tablename__ = "user_exercise_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    exercise_type = Column(String, nullable=False, index=True)
    exercise_key = Column(String, nullable=False, index=True)

    attempts = Column(Integer, default=1, nullable=False)
    times_failed = Column(Integer, default=0, nullable=False)
    last_is_correct = Column(Boolean, default=True, nullable=False)
    last_completed_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    __table_args__ = (
        UniqueConstraint("user_id", "exercise_type", "exercise_key", name="uq_user_exercise_history"),
    )

    user = relationship("User")

