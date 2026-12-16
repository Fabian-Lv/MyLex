import api from './api';

export const gameStateService = {
  getActiveGameStates: async () => {
    const response = await api.get('/api/game-state');
    return response.data;
  },

  saveGameState: async (listId, gameType, stateData) => {
    const response = await api.post('/api/game-state', {
      list_id: listId,
      game_type: gameType,
      state_data: stateData
    });
    return response.data;
  },

  deleteGameState: async (gameType, listId) => {
    const response = await api.delete(`/api/game-state/${gameType}/${listId}`);
    return response.data;
  }
};
