import api from './api';

export const roadmapService = {
  getRoadmapOverview: async () => {
    const response = await api.get('/api/roadmap/topics');
    return response.data;
  },

  getTopicTheory: async (slug) => {
    const response = await api.get(`/api/roadmap/topics/${slug}/theory`);
    return response.data;
  },

  getStudyExercises: async (slug, limit = 10) => {
    const response = await api.get(`/api/roadmap/topics/${slug}/exercises?limit=${limit}`);
    return response.data;
  },

  getAdaptivePractice: async (slug, limit = 10, errorsOnly = false) => {
    const response = await api.post(`/api/roadmap/topics/${slug}/practice?limit=${limit}&errors_only=${errorsOnly}`);
    return response.data;
  },

  submitPractice: async (slug, answers) => {
    const response = await api.post(`/api/roadmap/topics/${slug}/submit-practice`, { answers });
    return response.data;
  },

  markTheoryRead: async (slug) => {
    const response = await api.post(`/api/roadmap/topics/${slug}/mark-read`);
    return response.data;
  }
};

export default roadmapService;
