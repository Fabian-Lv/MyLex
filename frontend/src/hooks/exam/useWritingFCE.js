import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { examService } from '../../services/examService';
import { adaptiveAiService } from '../../services/adaptiveAiService';

export function useWritingFCE() {
  const [searchParams] = useSearchParams();
  const initialPart = parseInt(searchParams.get('part') || '1', 10);

  const [part, setPart] = useState(initialPart);
  const [formatType, setFormatType] = useState('essay');
  const [loadingPrompt, setLoadingPrompt] = useState(true);
  const [promptData, setPromptData] = useState(null);
  const [text, setText] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [viewMode, setViewMode] = useState('write'); // 'write' | 'errors'
  const [errorLogs, setErrorLogs] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  const loadWritingErrors = useCallback(async () => {
    try {
      setLoadingErrors(true);
      const logs = await adaptiveAiService.getErrorLogs('writing_fce', 50);
      setErrorLogs(logs || []);
    } catch (err) {
      console.error('Failed to load writing errors:', err);
    } finally {
      setLoadingErrors(false);
    }
  }, []);

  const loadPrompt = useCallback(async (p, f) => {
    try {
      setLoadingPrompt(true);
      setEvaluation(null);
      setText('');
      const data = await examService.getWritingPrompt(p, f);
      setPromptData(data);
    } catch (err) {
      console.error('Failed to load writing prompt:', err);
    } finally {
      setLoadingPrompt(false);
    }
  }, []);

  useEffect(() => {
    loadPrompt(part, formatType);
  }, [part, formatType, loadPrompt]);

  const words = text.trim() ? text.trim().split(/\s+/) : [];
  const wordCount = words.length;
  const isWordCountValid = wordCount >= 140 && wordCount <= 190;

  const selectPart = useCallback((nextPart) => {
    setPart(nextPart);
    setFormatType(nextPart === 1 ? 'essay' : 'article');
    setText('');
    setEvaluation(null);
  }, []);

  const switchToErrorsMode = useCallback(() => {
    setViewMode('errors');
    loadWritingErrors();
  }, [loadWritingErrors]);

  const handleEvaluate = useCallback(async () => {
    if (!text.trim() || !promptData) return;
    try {
      setEvaluating(true);
      const res = await examService.evaluateWriting({
        exercise_id: promptData.exercise_id || null,
        part,
        format_type: formatType,
        prompt: promptData.topic_prompt,
        text,
        target_words: promptData.user_random_words || []
      });
      setEvaluation(res);
    } catch (err) {
      console.error('Failed to evaluate writing:', err);
    } finally {
      setEvaluating(false);
    }
  }, [text, promptData, part, formatType]);

  return {
    part,
    formatType,
    setFormatType,
    loadingPrompt,
    promptData,
    text,
    setText,
    evaluating,
    evaluation,
    viewMode,
    setViewMode,
    errorLogs,
    loadingErrors,
    wordCount,
    isWordCountValid,
    selectPart,
    switchToErrorsMode,
    loadPrompt,
    handleEvaluate
  };
}
