import { useState, useEffect, useMemo } from 'react';
import { adaptiveAiService } from '../../services/adaptiveAiService';

export function useTrapsPractice() {
  const [menuTab, setMenuTab] = useState('roadmap');
  const [selectedPillar, setSelectedPillar] = useState(null);

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    total: 0,
    tested: 0,
    mastered: 0,
    failed_total: 0,
    tested_total: 0,
    failed_traps_count: 0,
    accuracy: 0
  });
  const [errorLogs, setErrorLogs] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sessionSize, setSessionSize] = useState(10);
  const [startingSession, setStartingSession] = useState(false);
  const [sessionNotice, setSessionNotice] = useState('');

  const [sessionActive, setSessionActive] = useState(false);
  const [sessionTraps, setSessionTraps] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [sessionResults, setSessionResults] = useState([]);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [lastSessionMode, setLastSessionMode] = useState('adaptive');

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [summaryData, logsData] = await Promise.all([
        adaptiveAiService.getTrapsSummary(),
        adaptiveAiService.getErrorLogs('traps_practice', 50)
      ]);
      if (summaryData) setSummary(summaryData);
      setErrorLogs(logsData || []);
    } catch (err) {
      console.error('Error loading traps overview:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const refreshErrors = async () => {
    try {
      setLoadingErrors(true);
      const logsData = await adaptiveAiService.getErrorLogs('traps_practice', 50);
      setErrorLogs(logsData || []);
    } catch (err) {
      console.error('Error loading traps error logs:', err);
    } finally {
      setLoadingErrors(false);
    }
  };

  const startSession = async (mode = 'adaptive', overrideCategory = null) => {
    try {
      setStartingSession(true);
      setSessionNotice('');
      const categoryToUse = overrideCategory !== null ? overrideCategory : selectedCategory;
      const pool = await adaptiveAiService.getAdaptiveTrapsSession({
        level: selectedLevel,
        category: categoryToUse,
        mode,
        limit: sessionSize
      });

      if (mode === 'errors_only' && (!pool || pool.length === 0)) {
        setSessionNotice('No recorded trap errors match your current filters. Practice new traps first to build an error review set.');
        return;
      }

      if (!pool || pool.length === 0) {
        setSessionNotice('No traps are available for the selected filters.');
        return;
      }

      setLastSessionMode(mode);
      setSessionTraps(pool);
      setCurrentIndex(0);
      setSelectedOption(null);
      setHasAnswered(false);
      setSessionResults([]);
      setSessionFinished(false);
      setSessionActive(true);
    } catch (err) {
      console.error('Error starting adaptive traps session:', err);
      setSessionNotice('Could not start the session. Please try again.');
    } finally {
      setStartingSession(false);
    }
  };

  const currentTrap = sessionTraps[currentIndex];

  const currentOptions = useMemo(() => {
    if (!currentTrap) return [];
    const correct = currentTrap.correct_answer;
    const mistakes = currentTrap.common_mistakes || [];
    const set = new Set([correct, ...mistakes]);
    const arr = Array.from(set);
    return arr.sort(() => 0.5 - Math.random());
  }, [currentTrap]);

  const handleSelectOption = async (option) => {
    if (hasAnswered || savingResult) return;

    setSelectedOption(option);
    setHasAnswered(true);

    const isCorrect = option.trim().toLowerCase() === currentTrap.correct_answer.trim().toLowerCase();

    setSavingResult(true);
    try {
      await adaptiveAiService.recordTrapResult({
        trapId: currentTrap.id,
        isCorrect,
        userInput: option,
        correctAnswer: currentTrap.correct_answer,
        explanation: currentTrap.explanation,
        errorCategory: currentTrap.category,
        sourceExercise: 'traps_practice'
      });
    } catch (err) {
      console.error('Failed to record trap result to DB:', err);
    } finally {
      setSavingResult(false);
    }

    setSessionResults((prev) => [
      ...prev,
      {
        trap: currentTrap,
        userAnswer: option,
        isCorrect
      }
    ]);
  };

  const handleNextTrap = () => {
    if (currentIndex < sessionTraps.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setHasAnswered(false);
    } else {
      setSessionFinished(true);
      loadInitialData();
    }
  };

  const difficultyBadge = (level) => {
    if (level === 'A1' || level === 'A2') {
      return { label: 'Easy (A1-A2)', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' };
    }
    if (level === 'B1') {
      return { label: 'Medium (B1)', color: 'bg-[#00c3ff]/20 text-[#00c3ff] border-[#00c3ff]/40' };
    }
    return { label: 'Hard (B2-C1)', color: 'bg-cyan-600/20 text-cyan-300 border-cyan-500/40' };
  };

  return {
    menuTab,
    setMenuTab,
    selectedPillar,
    setSelectedPillar,
    loading,
    summary,
    errorLogs,
    loadingErrors,
    selectedLevel,
    setSelectedLevel,
    selectedCategory,
    setSelectedCategory,
    sessionSize,
    setSessionSize,
    startingSession,
    sessionNotice,
    setSessionNotice,
    sessionActive,
    setSessionActive,
    sessionTraps,
    currentIndex,
    selectedOption,
    hasAnswered,
    sessionResults,
    sessionFinished,
    savingResult,
    lastSessionMode,
    currentTrap,
    currentOptions,
    refreshErrors,
    startSession,
    handleSelectOption,
    handleNextTrap,
    difficultyBadge
  };
}
