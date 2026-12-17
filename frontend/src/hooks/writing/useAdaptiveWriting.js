import { useState, useEffect } from 'react';
import { useVocabulary } from '../vocabulary/useVocabulary';
import { adaptiveAiService } from '../../services/adaptiveAiService';

export function useAdaptiveWriting() {
  const { lists, fetchLists } = useVocabulary();

  const [selectedListIds, setSelectedListIds] = useState([]);
  const [level, setLevel] = useState('B1');
  const [loadingPrompt, setLoadingPrompt] = useState(false);
  const [promptData, setPromptData] = useState(null);

  const [userTranslation, setUserTranslation] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [correctionResult, setCorrectionResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  useEffect(() => {
    if (lists.length > 0 && selectedListIds.length === 0) {
      setSelectedListIds([lists[0].id]);
    }
  }, [lists, selectedListIds.length]);

  const toggleListSelection = (id) => {
    setSelectedListIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const handleGeneratePrompt = async () => {
    if (selectedListIds.length === 0) return;
    setLoadingPrompt(true);
    setErrorMsg(null);
    setCorrectionResult(null);
    setUserTranslation('');

    try {
      const data = await adaptiveAiService.generateTranslationPrompt({
        list_ids: selectedListIds,
        source_language: 'es',
        target_language: 'en',
        level,
        topic: 'everyday conversation and daily life situations',
        word_count: 5,
        trap_count: 2,
        ai_language: 'en'
      });
      setPromptData(data);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Error generating adaptive translation exercise.');
    } finally {
      setLoadingPrompt(false);
    }
  };

  const handleEvaluate = async () => {
    if (!userTranslation.trim() || !promptData) return;
    setEvaluating(true);
    setErrorMsg(null);

    try {
      const targetWords = promptData.target_words.map((w) => ({
        word_id: w.word_id,
        name: w.name
      }));
      const targetTraps = promptData.target_traps.map((t) => ({
        trap_id: t.trap_id,
        correct_answer: t.correct_answer
      }));

      const res = await adaptiveAiService.correctStructuredTranslation({
        user_translation: userTranslation.trim(),
        original_text: promptData.text_to_translate,
        target_words: targetWords,
        target_traps: targetTraps,
        source_language: 'es',
        target_language: 'en',
        ai_language: 'en'
      });
      setCorrectionResult(res);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Error evaluating translation.');
    } finally {
      setEvaluating(false);
    }
  };

  return {
    lists,
    selectedListIds,
    level,
    setLevel,
    loadingPrompt,
    promptData,
    userTranslation,
    setUserTranslation,
    evaluating,
    correctionResult,
    errorMsg,
    toggleListSelection,
    handleGeneratePrompt,
    handleEvaluate
  };
}
