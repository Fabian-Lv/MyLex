import api from './api';

export const grammarService = {
  getTopics: async (language = 'en') => {
    const response = await api.get(`/api/grammar/${language}`);
    return response.data;
  },

  generateExercises: async (listIds, topicIds, language = 'en', mode = 'no_ai') => {
    const response = await api.post('/api/grammar/generate-exercises', {
      list_ids: listIds,
      topic_ids: topicIds,
      language,
      mode
    });
    return response.data;
  },

  recordResult: async (payload) => {
    const response = await api.post('/api/grammar/record-result', payload);
    return response.data;
  }
};
