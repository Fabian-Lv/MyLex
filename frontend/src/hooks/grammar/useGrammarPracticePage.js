import { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGrammar } from './useGrammar';
import { progressService } from '../../services/progressService';
import { grammarService } from '../../services/grammarService';

export function useGrammarPracticePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showTheoryModal, setShowTheoryModal] = useState(false);

  const {
    selectedListIds,
    selectedTopicIds,
    selectedLanguage,
    selectedMode,
    setSelectedListIds,
    setSelectedTopicIds,
    setSelectedLanguage,
    setSelectedMode,
    exercises,
    loadingExercises,
    currentExerciseIndex,
    topics,
    startPractice,
    nextExercise,
    resetPractice
  } = useGrammar();

  useEffect(() => {
    if (location.state?.selectedTopicIds) {
      setSelectedListIds(location.state.selectedListIds || []);
      setSelectedTopicIds(location.state.selectedTopicIds);
      setSelectedLanguage(location.state.selectedLanguage || 'en');
      setSelectedMode(location.state.selectedMode || 'no_ai');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  useEffect(() => {
    if (selectedTopicIds?.length > 0) {
      startPractice();
    }
    return () => resetPractice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedListIds, selectedTopicIds, selectedLanguage, selectedMode]);

  const handleQuit = useCallback(() => {
    resetPractice();
    navigate('/app/grammar');
  }, [resetPractice, navigate]);

  const handleExerciseComplete = useCallback(
    async (isCorrect, userAnswer = '') => {
      const currentEx = exercises[currentExerciseIndex];
      if (currentEx?.word_id) {
        try {
          await progressService.saveBulkProgress([
            {
              word_id: currentEx.word_id,
              game: 'grammar',
              is_correct: isCorrect
            }
          ]);
        } catch (err) {
          console.error('Failed to save progress', err);
        }
      }

      if (currentEx) {
        const isMatching = currentEx.dynamic === 'matching' && Array.isArray(currentEx.pairs);
        const formattedExpected = isMatching
          ? currentEx.pairs.map((p) => `${p.left} → ${p.right}`).join(' | ')
          : currentEx.expected_answer || '';
        const formattedContext = isMatching
          ? currentEx.context_sentence || currentEx.instruction || 'Match pairs'
          : currentEx.context_sentence || null;

        try {
          await grammarService.recordResult({
            exercise_id: String(currentEx.id),
            topic: currentEx.topic || 'grammar',
            dynamic: currentEx.dynamic || 'fill_in_blank',
            is_correct: Boolean(isCorrect),
            user_input: userAnswer || '',
            expected_answer: formattedExpected,
            word_name: currentEx.word_name || null,
            context_sentence: formattedContext,
            sentence_parts: currentEx.sentence_parts || null,
            options: currentEx.options || null,
            instruction: currentEx.instruction || null
          });
        } catch (err) {
          console.error('Failed to record grammar result', err);
        }
      }

      if (currentExerciseIndex < exercises.length - 1) {
        nextExercise();
      } else {
        alert('Practice completed! Returning to menu.');
        handleQuit();
      }
    },
    [exercises, currentExerciseIndex, nextExercise, handleQuit]
  );

  const exercise = exercises?.[currentExerciseIndex] || null;
  const currentTopicMeta = exercise ? topics.find((t) => t.id === exercise.topic) : null;

  return {
    exercises,
    loadingExercises,
    currentExerciseIndex,
    exercise,
    currentTopicMeta,
    showTheoryModal,
    setShowTheoryModal,
    handleQuit,
    handleExerciseComplete
  };
}
