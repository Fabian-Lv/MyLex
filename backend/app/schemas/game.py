from pydantic import BaseModel, ConfigDict
from typing import Dict, Any, Optional
from datetime import datetime

class GameStateBase(BaseModel):
    list_id: int
    game_type: str
    state_data: Dict[str, Any]

class GameStateCreate(GameStateBase):
    pass

class GameStateResponse(GameStateBase):
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
