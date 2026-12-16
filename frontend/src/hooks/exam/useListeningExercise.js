import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examService } from '../../services/examService';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import {
  speakWithPreferredTts,
  stopSpeech,
  pauseOrResumeAiAudio
} from '../../utils/ttsVoice';

export function useListeningExercise() {
  const { part } = useParams();
  const navigate = useNavigate();
  const partNumber = parseInt(part || '1');

  const [mode, setMode] = useState('bank');
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exercise, setExercise] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [errorLogs, setErrorLogs] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  const [playCounts, setPlayCounts] = useState({});
  const [currentlyPlayingKey, setCurrentlyPlayingKey] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const ttsMode = 'ai';

  const [markedDifficultWords, setMarkedDifficultWords] = useState([]);
  const [savingWords, setSavingWords] = useState(false);
  const [wordsSavedSuccess, setWordsSavedSuccess] = useState(false);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [loadingRemaining, setLoadingRemaining] = useState(false);
  const [waitingForNext, setWaitingForNext] = useState(false);
  const waitingForNextRef = useRef(false);
  const audioBlobCacheRef = useRef(new Map());
  const staticAudioRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  const loadSectionErrors = async () => {
    try {
      setLoadingErrors(true);
      const logs = await adaptiveAiService.getErrorLogs(`listening_part${partNumber}`, 50);
      setErrorLogs(logs || []);
    } catch (err) {
      console.error('Failed to load listening errors:', err);
    } finally {
      setLoadingErrors(false);
    }
  };

  useEffect(() => {
    window.speechSynthesis.cancel();
    setStarted(false);
    setExercise(null);
    setResult(null);
    setUserAnswers({});
    setCurrentItemIndex(0);
    if (mode === 'errors') {
      loadSectionErrors();
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [partNumber, mode]);

  const loadExercise = async (selectedMode) => {
    try {
      window.speechSynthesis.cancel();
      setLoading(true);
      setLoadingRemaining(false);
      setWaitingForNext(false);
      waitingForNextRef.current = false;
      setResult(null);
      setUserAnswers({});
      setPlayCounts({});
      setCurrentlyPlayingKey(null);
      setMarkedDifficultWords([]);
      setWordsSavedSuccess(false);
      setCurrentItemIndex(0);
      setStarted(true);

      const isProgressiveAi = selectedMode === 'ai';
      const data = await examService.getListeningExercise(partNumber, selectedMode, isProgressiveAi);
      setExercise(data);
      setLoading(false);

      if (isProgressiveAi && data?.is_partial && data?.id) {
        setLoadingRemaining(true);
        examService
          .generateRemainingListening(data.id)
          .then((fullData) => {
            if (fullData) {
              setExercise(fullData);
              if (waitingForNextRef.current) {
                waitingForNextRef.current = false;
                setWaitingForNext(false);
                setCurrentItemIndex((prev) => prev + 1);
              }
            }
          })
          .catch((err) => {
            console.error('Failed to silently load remaining listening exercises:', err);
            waitingForNextRef.current = false;
            setWaitingForNext(false);
          })
          .finally(() => {
            setLoadingRemaining(false);
          });
      }
    } catch (err) {
      console.error('Failed to load listening exercise:', err);
      setExercise(null);
      setLoading(false);
    }
  };

  const stopAudio = () => {
    if (staticAudioRef.current) {
      staticAudioRef.current.pause();
      staticAudioRef.current = null;
    }
    stopSpeech();
    setCurrentlyPlayingKey(null);
    setIsPaused(false);
  };

  const playAudio = async (key, textToSpeak, audioUrl = null, voiceGender = null, ignoreLimit = false) => {
    if (!textToSpeak && !audioUrl) return;

    const currentCount = playCounts[key] || 0;
    if (!ignoreLimit && currentCount >= 2 && currentlyPlayingKey !== key) {
      alert('You have already reached the maximum of 2 listens allowed for this recording.');
      return;
    }

    if (currentlyPlayingKey === key) {
      if (staticAudioRef.current) {
        if (isPaused) {
          staticAudioRef.current.play();
          setIsPaused(false);
        } else {
          staticAudioRef.current.pause();
          setIsPaused(true);
        }
        return;
      }
      if (ttsMode === 'ai') {
        const pausedState = pauseOrResumeAiAudio();
        if (pausedState !== null) {
          setIsPaused(pausedState);
          return;
        }
      }
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
      return;
    }

    if (audioUrl && ttsMode === 'ai') {
      stopAudio();
      const resolvedUrl = audioUrl.startsWith('http') ? audioUrl : `${API_URL}${audioUrl}`;
      let playableUrl = audioBlobCacheRef.current.get(resolvedUrl);
      if (!playableUrl) {
        try {
          const resp = await fetch(resolvedUrl);
          if (resp.ok) {
            const blob = await resp.blob();
            playableUrl = URL.createObjectURL(blob);
            audioBlobCacheRef.current.set(resolvedUrl, playableUrl);
          } else {
            playableUrl = resolvedUrl;
          }
        } catch {
          playableUrl = resolvedUrl;
        }
      }
      const audio = new Audio(playableUrl);
      staticAudioRef.current = audio;
      audio.onplay = () => {
        setCurrentlyPlayingKey(key);
        setIsPaused(false);
        setPlayCounts((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
      };
      audio.onended = () => {
        staticAudioRef.current = null;
        setCurrentlyPlayingKey(null);
        setIsPaused(false);
      };
      audio.onerror = () => {
        staticAudioRef.current = null;
        setCurrentlyPlayingKey(null);
        setIsPaused(false);
      };
      audio.play().catch(() => {
        staticAudioRef.current = null;
        setCurrentlyPlayingKey(null);
        setIsPaused(false);
      });
      return;
    }

    speakWithPreferredTts(textToSpeak, {
      lang: 'en-GB',
      modeOverride: ttsMode,
      voiceGender,
      onStart: () => {
        setCurrentlyPlayingKey(key);
        setIsPaused(false);
        setPlayCounts((prev) => ({
          ...prev,
          [key]: (prev[key] || 0) + 1
        }));
      },
      onEnd: () => {
        setCurrentlyPlayingKey(null);
        setIsPaused(false);
      },
      onError: () => {
        setCurrentlyPlayingKey(null);
        setIsPaused(false);
      }
    });
  };

  const handleAnswerChange = (itemId, val) => {
    setUserAnswers((prev) => ({ ...prev, [itemId]: val }));
  };

  const handleSubmit = async () => {
    if (Object.keys(userAnswers).length === 0) return;
    try {
      stopAudio();
      setSubmitting(true);
      const res = await examService.submitListeningExercise(partNumber, {
        part: partNumber,
        exercise_id: exercise?.id,
        answers: userAnswers,
        difficult_words: markedDifficultWords
      });
      setResult(res);
    } catch (err) {
      console.error('Failed to submit listening answers:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleDifficultWord = (word) => {
    const clean = word.replace(/[^a-zA-Z'-]/g, '').trim().toLowerCase();
    if (!clean || clean.length < 3) return;

    setMarkedDifficultWords((prev) => {
      if (prev.includes(clean)) {
        return prev.filter((w) => w !== clean);
      }
      return [...prev, clean];
    });
    setWordsSavedSuccess(false);
  };

  const handleSaveDifficultWords = async () => {
    if (markedDifficultWords.length === 0) return;
    try {
      setSavingWords(true);
      await examService.markDifficultWords(markedDifficultWords);
      setWordsSavedSuccess(true);
    } catch (err) {
      console.error('Failed to save difficult words:', err);
    } finally {
      setSavingWords(false);
    }
  };

  return {
    navigate,
    partNumber,
    mode,
    setMode,
    started,
    loading,
    exercise,
    userAnswers,
    submitting,
    result,
    errorLogs,
    loadingErrors,
    playCounts,
    currentlyPlayingKey,
    isPaused,
    markedDifficultWords,
    savingWords,
    wordsSavedSuccess,
    currentItemIndex,
    setCurrentItemIndex,
    loadingRemaining,
    waitingForNext,
    setWaitingForNext,
    waitingForNextRef,
    loadExercise,
    playAudio,
    stopAudio,
    handleAnswerChange,
    handleSubmit,
    toggleDifficultWord,
    handleSaveDifficultWords
  };
}
