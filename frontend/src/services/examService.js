import api from './api';

export const examService = {
  // Reading & Use of English
  getReadingExercise: async (part, mode = 'bank') => {
    const res = await api.get(`/api/exam/reading/part/${part}?mode=${mode}`);
    return res.data;
  },

  submitReadingExercise: async (part, payload) => {
    const res = await api.post(`/api/exam/reading/part/${part}/submit`, payload);
    return res.data;
  },

  // Writing FCE
  getWritingPrompt: async (part = 1, formatType = 'essay') => {
    const res = await api.get(`/api/exam/writing/prompt?part=${part}&format_type=${formatType}`);
    return res.data;
  },

  evaluateWriting: async (payload) => {
    const res = await api.post('/api/exam/writing/evaluate', payload);
    return res.data;
  },

  // Listening
  getListeningExercise: async (part, mode = 'bank', progressive = false) => {
    const res = await api.get(`/api/exam/listening/part/${part}?mode=${mode}&progressive=${progressive}`);
    return res.data;
  },

  generateRemainingListening: async (exerciseId) => {
    const res = await api.post(
      `/api/exam/listening/${exerciseId}/generate-remaining`,
      {},
      { skipGlobalLoader: true }
    );
    return res.data;
  },

  submitListeningExercise: async (part, payload) => {
    const res = await api.post(`/api/exam/listening/part/${part}/submit`, payload);
    return res.data;
  },

  markDifficultWords: async (words) => {
    const res = await api.post('/api/exam/listening/mark-difficult-words', { words });
    return res.data;
  },

  // Speaking
  getSpeakingPrompt: async (part = 1) => {
    const res = await api.get(`/api/exam/speaking/prompt?part=${part}`);
    return res.data;
  },

  analyzeSpeaking: async (payload) => {
    const res = await api.post('/api/exam/speaking/analyze', payload, { skipGlobalLoader: true });
    return res.data;
  },

  getPartnerTurn: async (payload) => {
    const res = await api.post('/api/exam/speaking/partner-turn', payload, { skipGlobalLoader: true });
    return res.data;
  },

  // Audio transcription helper
  transcribeAudio: async (audioBlob) => {
    const formData = new FormData();
    formData.append('file', audioBlob, 'speaking.webm');
    const res = await api.post('/api/chat/transcribe', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      skipGlobalLoader: true,
    });
    return res.data;
  }
};

export default examService;
