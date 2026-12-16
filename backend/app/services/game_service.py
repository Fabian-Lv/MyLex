from sqlalchemy.orm import Session
from fastapi import HTTPException
from datetime import datetime, timezone, timedelta
from app.models.game import GameState
from app.schemas.game import GameStateCreate

class GameService:
    def __init__(self, db: Session):
        self.db = db

    def save_game_state(self, user_id: str, data: GameStateCreate):
        state = self.db.query(GameState).filter(
            GameState.user_id == user_id,
            GameState.list_id == data.list_id,
            GameState.game_type == data.game_type
        ).first()

        if state:
            state.state_data = data.state_data
            state.updated_at = datetime.now(timezone.utc)
        else:
            state = GameState(
                user_id=user_id,
                list_id=data.list_id,
                game_type=data.game_type,
                state_data=data.state_data
            )
            self.db.add(state)
        
        self.db.commit()
        self.db.refresh(state)
        return state

    def get_active_game_states(self, user_id: str):
        # Return states updated within the last 24 hours
        cutoff = datetime.now(timezone.utc) - timedelta(hours=24)
        
        # Clean up old states while we're at it
        self.db.query(GameState).filter(
            GameState.user_id == user_id,
            GameState.updated_at < cutoff
        ).delete()
        self.db.commit()
        
        return self.db.query(GameState).filter(GameState.user_id == user_id).all()

    def get_game_state(self, user_id: str, game_type: str, list_id: int):
        cutoff = datetime.now(timezone.utc) - timedelta(hours=24)
        state = self.db.query(GameState).filter(
            GameState.user_id == user_id,
            GameState.list_id == list_id,
            GameState.game_type == game_type
        ).first()
        
        if state:
            if state.updated_at < cutoff:
                self.db.delete(state)
                self.db.commit()
                return None
            return state
        return None

    def delete_game_state(self, user_id: str, game_type: str, list_id: int):
        state = self.db.query(GameState).filter(
            GameState.user_id == user_id,
            GameState.list_id == list_id,
            GameState.game_type == game_type
        ).first()
        
        if state:
            self.db.delete(state)
            self.db.commit()
        return {"status": "success"}
