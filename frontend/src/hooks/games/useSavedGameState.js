import { useState, useEffect, useCallback } from 'react';
import { gameStateService } from '../../services/gameStateService';

/**
 * Loads active 24h saved game states for a given gameType and provides
 * a unified start/continue handler.
 */
export function useSavedGameState(gameType, selectedListId, startGame) {
  const [activeStates, setActiveStates] = useState([]);

  useEffect(() => {
    let mounted = true;
    gameStateService
      .getActiveGameStates()
      .then((states) => {
        if (mounted) {
          setActiveStates((states || []).filter((s) => s.game_type === gameType));
        }
      })
      .catch(console.error);
    return () => {
      mounted = false;
    };
  }, [gameType]);

  const savedState = activeStates.find((s) => s.list_id === selectedListId);

  const handleStartGame = useCallback(() => {
    if (savedState) {
      startGame(selectedListId, savedState.state_data);
    } else {
      startGame(selectedListId);
    }
  }, [savedState, selectedListId, startGame]);

  return {
    hasSavedState: Boolean(savedState),
    handleStartGame
  };
}
