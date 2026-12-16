from sqlalchemy import Column, String, Integer, JSON, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base

class GameState(Base):
    __tablename__ = "game_states"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    list_id = Column(Integer, ForeignKey("vocabulary_lists.id", ondelete="CASCADE"), nullable=False)
    game_type = Column(String, nullable=False) # e.g., 'random', 'synant', 'visual', 'hangman', 'listening', 'writing'
    state_data = Column(JSON, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        UniqueConstraint('user_id', 'list_id', 'game_type', name='uix_user_list_game'),
    )

    user = relationship("User")
    vocabulary_list = relationship("VocabularyList")
