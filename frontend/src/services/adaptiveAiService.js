import api from './api';

export const adaptiveAiService = {
  // --- 1. Algorithmic Word & Trap Selection ---
  getPrioritizedSelection: async ({ listIds, totalWords = 8, includeTraps = true, level = 'B1', trapCount = 2 }) => {
    const response = await api.post(
      `/api/word-stats/prioritized-selection?total_words=${totalWords}&include_traps=${includeTraps}&level=${level}&trap_count=${trapCount}`,
      listIds
    );
    return response.data;
  },

  // --- 2. Adaptive Writing Translation ---
  generateTranslationPrompt: async (payload) => {
    // payload: { list_ids, source_language, target_language, level, topic, word_count, trap_count, ai_language }
    const response = await api.post('/api/writing/generate-translation-prompt', payload);
    return response.data;
  },

  correctStructuredTranslation: async (payload) => {
    // payload: { user_translation, original_text, target_words, target_traps, source_language, target_language, ai_language }
    const response = await api.post('/api/writing/correct-structured', payload);
    return response.data;
  },

  // --- 3. Use of English ---
  generateUseOfEnglish: async (payload) => {
    // payload: { list_ids, level, language, focus_categories, exercise_count, ai_language }
    const response = await api.post('/api/grammar/use-of-english/generate', payload);
    return response.data;
  },

  validateUseOfEnglish: async (payload) => {
    // payload: { answers: [{ exercise_id, word_id, trap_id, target_answer, user_answer, exercise_type }], ai_language }
    const response = await api.post('/api/grammar/use-of-english/validate', payload);
    return response.data;
  },

  getAdvancedAnalytics: async () => {
    const response = await api.get('/api/grammar/analytics/advanced');
    return response.data;
  },

  // --- 4. Neural TTS ---
  synthesizeNeuralSpeech: async ({ text, voiceGender = 'female', voicePersonality = 'warm', voice = null }) => {
    const response = await api.post('/api/chat/tts/synthesize', {
      text,
      voice_gender: voiceGender,
      voice_personality: voicePersonality,
      voice,
    });
    return response.data;
  },

  // --- 5. Word Stats Audit & Tracking ---
  getGrammarTraps: async ({ category = null, level = null, orderByDifficulty = true } = {}) => {
    let url = `/api/word-stats/traps?order_by_difficulty=${orderByDifficulty}`;
    if (category && category !== 'all') url += `&category=${category}`;
    if (level && level !== 'all') url += `&level=${level}`;
    const response = await api.get(url);
    return response.data;
  },

  getTrapsSummary: async () => {
    const response = await api.get('/api/word-stats/traps/summary');
    return response.data;
  },

  getAdaptiveTrapsSession: async ({ category = null, level = null, mode = 'adaptive', limit = 10 } = {}) => {
    let url = `/api/word-stats/traps/adaptive-session?mode=${mode}&limit=${limit}`;
    if (category && category !== 'all') url += `&category=${category}`;
    if (level && level !== 'all') url += `&level=${level}`;
    const response = await api.get(url);
    return response.data;
  },

  recordTrapResult: async ({ trapId, isCorrect, userInput = null, correctAnswer = null, explanation = null, errorCategory = null, sourceExercise = 'traps_practice' }) => {
    const response = await api.post('/api/word-stats/trap', {
      trap_id: trapId,
      is_correct: isCorrect,
      source_exercise: sourceExercise,
      error_category: errorCategory,
      user_input: userInput,
      correct_answer: correctAnswer,
      explanation: explanation
    });
    return response.data;
  },

  getUserWordStats: async (listId = null) => {
    const url = listId ? `/api/word-stats/words?list_id=${listId}` : '/api/word-stats/words';
    const response = await api.get(url);
    return response.data;
  },

  getErrorLogs: async (sourceExercise = null, limit = 50) => {
    const url = sourceExercise
      ? `/api/word-stats/error-logs?source_exercise=${sourceExercise}&limit=${limit}`
      : `/api/word-stats/error-logs?limit=${limit}`;
    const response = await api.get(url);
    return response.data;
  },

  // --- 6. Word Lookups & Recovery Tracking ---
  logWordLookup: async ({ word, source }) => {
    try {
      const response = await api.post('/api/word-stats/log-word-lookup', { word, source });
      return response.data;
    } catch (e) {
      // Non-blocking telemetry
      return null;
    }
  },

  getRecoveryData: async ({ sourceExercise = null, mode = 'auto', limit = 20 } = {}) => {
    let url = `/api/word-stats/recovery-data?mode=${mode}&limit=${limit}`;
    if (sourceExercise) url += `&source_exercise=${sourceExercise}`;
    const response = await api.get(url);
    return response.data;
  },

  getErrorsAnalytics: async () => {
    const response = await api.get('/api/word-stats/errors-analytics');
    return response.data;
  },
};

