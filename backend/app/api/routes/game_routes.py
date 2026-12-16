from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.services.core.game_service import GameService
from app.schemas.game import GameStateCreate, GameStateResponse

router = APIRouter()

def get_game_service(db: Session = Depends(get_db)):
    return GameService(db)

@router.get("/game-state", response_model=List[GameStateResponse])
def get_active_game_states(
    current_user: User = Depends(get_current_user),
    service: GameService = Depends(get_game_service)
):
    """Get all active, non-expired game states for the user."""
    return service.get_active_game_states(current_user.id)

@router.post("/game-state", response_model=GameStateResponse)
def save_game_state(
    data: GameStateCreate,
    current_user: User = Depends(get_current_user),
    service: GameService = Depends(get_game_service)
):
    """Save or update the current state of a game."""
    return service.save_game_state(current_user.id, data)

@router.delete("/game-state/{game_type}/{list_id}")
def delete_game_state(
    game_type: str,
    list_id: int,
    current_user: User = Depends(get_current_user),
    service: GameService = Depends(get_game_service)
):
    """Delete a game state (e.g., when a game is finished)."""
    return service.delete_game_state(current_user.id, game_type, list_id)
