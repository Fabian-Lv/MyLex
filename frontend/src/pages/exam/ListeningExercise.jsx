import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import {
  FaHeadphones,
  FaPlay,
  FaPause,
  FaStop,
  FaCheckCircle,
  FaTimes,
  FaRedo,
  FaDatabase,
  FaVolumeUp,
  FaExclamationTriangle
} from 'react-icons/fa';
import { GiParrotHead } from 'react-icons/gi';
import { examService } from '../../services/examService';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import {
  speakWithPreferredTts,
  stopSpeech,
  pauseOrResumeAiAudio
} from '../../utils/ttsVoice';
import aiSvg from '../../assets/icons/AI.svg';

export default function ListeningExercise() {
  const { part } = useParams();
  const navigate = useNavigate();
  const partNumber = parseInt(part || '1');

  const [mode, setMode] = useState('bank'); // 'bank' | 'ai' | 'errors'
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exercise, setExercise] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [errorLogs, setErrorLogs] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  // Play counts per item or master: { [key: string]: number } (max 2 plays)
  const [playCounts, setPlayCounts] = useState({});
  const [currentlyPlayingKey, setCurrentlyPlayingKey] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const ttsMode = 'ai';

  // Difficult words marked by user after reviewing script
  const [markedDifficultWords, setMarkedDifficultWords] = useState([]);
  const [savingWords, setSavingWords] = useState(false);
  const [wordsSavedSuccess, setWordsSavedSuccess] = useState(false);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [loadingRemaining, setLoadingRemaining] = useState(false);
  const [waitingForNext, setWaitingForNext] = useState(false);
  const waitingForNextRef = useRef(false);
  const audioBlobCacheRef = useRef(new Map());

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

  const staticAudioRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

  // Browser TTS / Pre-generated Static Audio Playback with strict 2-plays maximum (unless ignoreLimit in review)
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

  const stopAudio = () => {
    if (staticAudioRef.current) {
      staticAudioRef.current.pause();
      staticAudioRef.current = null;
    }
    stopSpeech();
    setCurrentlyPlayingKey(null);
    setIsPaused(false);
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

  // Toggle word selection from revealed script
  const toggleDifficultWord = (word) => {
    const clean = word.replace(/[^a-zA-Z'-]/g, '').trim().toLowerCase();
    if (!clean || clean.length < 3) return;

    setMarkedDifficultWords((prev) => {
      if (prev.includes(clean)) {
        return prev.filter((w) => w !== clean);
      } else {
        return [...prev, clean];
      }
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

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
        <div className="flex w-full md:w-auto justify-between items-center">
          <button
            onClick={() => {
              stopAudio();
              navigate('/app/exam');
            }}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Exam Menu
          </button>
        </div>

        <div className="flex items-center gap-3">
          <h1 className="text-lg md:text-xl font-extrabold text-white flex items-center gap-2">
            Listening Paper · <span className="text-[#00c3ff]">Part {partNumber}</span>
          </h1>
        </div>

        {/* Mode Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-700">
          <button
            onClick={() => setMode('bank')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              mode === 'bank'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaDatabase /> Bank
          </button>
          <button
            onClick={() => setMode('ai')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              mode === 'ai'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GiParrotHead className="text-sm" /> AI Custom
          </button>
          <button
            onClick={() => setMode('errors')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              mode === 'errors'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-[#00c3ff]'
            }`}
          >
            <FaRedo /> Errors Review
          </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-8">
        {!started ? (
          mode === 'errors' ? (
            <ErrorReviewPanel
              title={`Listening Part ${partNumber} · Recorded Errors`}
              subtitle="Review mistakes logged in this listening section or retry an exercise where errors occurred."
              errors={errorLogs}
              loading={loadingErrors}
              emptyTitle={`No recorded errors found for Listening Part ${partNumber}`}
              emptyMessage="Complete listening exercises to track auditory or comprehension errors here."
              ctaLabel="Retry Failed Exercise"
              onPracticeErrors={() => loadExercise('errors')}
              hideAnswers={partNumber === 1 || partNumber === 3 || partNumber === 4}
              getPrompt={(log) => {
                const fc = log.exercise_data?.full_content;
                const failedItem = log.exercise_data?.failed_item;
                if (partNumber === 1 && fc?.extracts && failedItem) {
                  const found = fc.extracts.find((e) => String(e.number) === String(failedItem));
                  if (found?.question) return found.question;
                }
                if (partNumber === 4 && fc?.questions && failedItem) {
                  const found = fc.questions.find((q) => String(q.number) === String(failedItem));
                  if (found?.question) return found.question;
                }
                return fc?.title || `Listening Part ${partNumber}`;
              }}
              getCategory={(log) => log.error_category}
              getItemLabel={(log) => log.exercise_data?.failed_item ? `Item ${log.exercise_data.failed_item}` : null}
            />
          ) : (
            <div className="p-8 md:p-12 rounded-3xl bg-slate-900/80 border border-[#00c3ff]/30 text-center space-y-5 shadow-xl">
              <span className="inline-block px-3 py-1 rounded-full bg-[#00c3ff]/15 text-[#00c3ff] text-[11px] font-black uppercase tracking-wider border border-[#00c3ff]/30">
                {mode === 'ai' ? 'AI Custom Generation' : 'Adaptive Bank Selection'}
              </span>
              <h2 className="text-2xl font-black text-white">
                Listening Paper · Part {partNumber}
              </h2>
              <p className="text-xs md:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                {mode === 'ai'
                  ? 'Creating with AI generates a personalized listening exercise focused on your weak words and past mistakes.'
                  : 'Bank mode selects an exercise from our curated question bank, prioritizing areas where you had previous errors.'}
              </p>

              {/* Bank vs AI Switch */}
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-700">
                  <button
                    type="button"
                    onClick={() => setMode('bank')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      mode === 'bank'
                        ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FaDatabase /> Bank
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('ai')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      mode === 'ai'
                        ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <GiParrotHead className="text-sm" /> AI Custom
                  </button>
                </div>
              </div>
              <div className="flex justify-center items-center pt-2">
                <button
                  onClick={() => loadExercise(mode)}
                  className={`relative overflow-visible py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all inline-flex items-center gap-2 cursor-pointer ${
                    mode === 'ai' ? 'pl-14 pr-7' : 'px-7'
                  }`}
                >
                  {mode === 'ai' && (
                    <img
                      src={aiSvg}
                      alt="AI"
                      className="absolute -left-1 -top-3.5 w-14 h-14 object-contain drop-shadow-[0_4px_10px_rgba(0,195,255,0.45)] pointer-events-none select-none"
                    />
                  )}
                  <FaPlay />
                  <span>{mode === 'ai' ? 'Generate' : `Start Part ${partNumber}`}</span>
                </button>
              </div>
            </div>
          )
        ) : loading ? (
          <div className="py-24 text-center text-gray-400 space-y-3">
            <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">
              Loading Listening Part {partNumber} ({mode === 'ai' ? 'Generating with AI...' : mode === 'errors' ? 'Searching previous errors in this section...' : 'Fetching from bank'})...
            </p>
          </div>
        ) : !exercise ? (
          <div className="p-12 text-center text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
            {mode === 'errors' ? 'No registered errors found for this listening part yet. Good job!' : 'No listening exercise available.'}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Title & Instructions Banner */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-extrabold tracking-widest text-[#00c3ff] flex items-center gap-1.5">
                  <FaHeadphones /> Cambridge B2 Listening
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold text-xs border border-slate-700">
                  Max 2 plays per recording
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-white">{exercise.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{exercise.instructions}</p>
            </motion.div>

            {/* MASTER AUDIO PLAYER (FOR PARTS 2 & 4) */}
            {(partNumber === 2 || partNumber === 4) && exercise.audio_text && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-[#0e1f36] border border-[#00c3ff]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#00c3ff]/20 text-[#00c3ff] flex items-center justify-center text-xl border border-[#00c3ff]/30">
                    <FaVolumeUp />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">Audio Recording</h3>
                    <p className="text-xs text-slate-400">
                      Played: <strong>{playCounts['master'] || 0} / 2 times</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    disabled={(playCounts['master'] || 0) >= 2 && currentlyPlayingKey !== 'master'}
                    onClick={() => playAudio('master', exercise.audio_text, exercise.audio_url, exercise.voice_gender)}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {currentlyPlayingKey === 'master' ? (
                      isPaused ? (
                        <>
                          <FaPlay /> Resume
                        </>
                      ) : (
                        <>
                          <FaPause /> Pause
                        </>
                      )
                    ) : (playCounts['master'] || 0) >= 2 ? (
                      'Max Listens Reached'
                    ) : (
                      <>
                        <FaPlay /> Listen ({((playCounts['master'] || 0) + 1)} of 2)
                      </>
                    )}
                  </button>

                  {currentlyPlayingKey === 'master' && (
                    <button
                      onClick={stopAudio}
                      className="p-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-md"
                    >
                      <FaStop />
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP NAVIGATION BAR (ONE BY ONE) */}
            {(() => {
              const items =
                partNumber === 1
                  ? exercise.extracts || []
                  : partNumber === 2
                  ? exercise.gaps || []
                  : partNumber === 3
                  ? exercise.speakers || []
                  : exercise.questions || [];
              if (items.length === 0) return null;
              const totalExpected =
                exercise.expected_total && exercise.expected_total > items.length
                  ? exercise.expected_total
                  : items.length;
              const safeIdx = Math.min(currentItemIndex, items.length - 1);
              const currentItem = items[safeIdx];
              const currentKey = currentItem
                ? partNumber === 3
                  ? String(currentItem.speaker_id)
                  : String(currentItem.number)
                : null;
              const isCurrentAnswered = Boolean(currentKey && userAnswers[currentKey]?.toString().trim());

              return (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl">
                  <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">
                    {partNumber === 3 ? 'Speaker' : 'Question'} {safeIdx + 1} of {totalExpected}
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap justify-center">
                    {Array.from({ length: totalExpected }).map((_, idx) => {
                      const item = items[idx];
                      const keyId = item
                        ? partNumber === 3
                          ? String(item.speaker_id)
                          : String(item.number)
                        : `pending_${idx + 1}`;
                      const resKey = item
                        ? partNumber === 3
                          ? `Speaker ${item.speaker_id}`
                          : keyId
                        : null;
                      const resItem = resKey ? result?.results.find((r) => r.item_id === resKey) : null;
                      const isCurrent = idx === safeIdx;
                      const hasAns = Boolean(item && userAnswers[keyId]?.toString().trim());
                      const canJump =
                        Boolean(result) ||
                        idx <= safeIdx ||
                        (isCurrentAnswered && idx === safeIdx + 1);

                      let pillCls = 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white';
                      if (resItem) {
                        pillCls = resItem.is_correct
                          ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                          : 'bg-rose-950/60 border-rose-500 text-rose-300';
                      } else if (isCurrent) {
                        pillCls = 'bg-[#00c3ff] text-slate-950 border-[#00c3ff] shadow-md';
                      } else if (hasAns) {
                        pillCls = 'bg-[#00c3ff]/20 border-[#00c3ff]/40 text-[#00c3ff]';
                      }

                      return (
                        <button
                          key={keyId}
                          type="button"
                          disabled={!canJump}
                          onClick={() => {
                            if (!canJump) return;
                            if (idx < items.length) {
                              setCurrentItemIndex(idx);
                            } else if (loadingRemaining) {
                              waitingForNextRef.current = true;
                              setWaitingForNext(true);
                            }
                          }}
                          className={`w-7 h-7 rounded-lg text-xs font-extrabold transition-all border ${
                            canJump ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                          } ${pillCls} ${isCurrent && resItem ? 'ring-2 ring-white' : ''}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* PART 1: 8 SHORT EXTRACTS */}
            {partNumber === 1 && exercise.extracts && (
              <div className="space-y-6">
                {[exercise.extracts[Math.min(currentItemIndex, exercise.extracts.length - 1)]].filter(Boolean).map((ext) => {
                  const extKey = `ext_${ext.number}`;
                  const count = playCounts[extKey] || 0;
                  const resItem = result?.results.find((r) => r.item_id === String(ext.number));

                  return (
                    <motion.div
                      key={ext.number}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-6 rounded-2xl border space-y-4 transition-all ${
                        resItem
                          ? resItem.is_correct
                            ? 'bg-emerald-950/20 border-emerald-500/40'
                            : 'bg-rose-950/20 border-rose-500/40'
                          : 'bg-slate-900/80 border-slate-800'
                      }`}
                    >
                      {/* Extract Header with Individual Audio Play Button */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                        <span className="font-extrabold text-sm text-[#00c3ff] uppercase tracking-wider">
                          Extract {ext.number}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            disabled={count >= 2 && currentlyPlayingKey !== extKey}
                            onClick={() => playAudio(extKey, ext.audio_text, ext.audio_url, ext.voice_gender)}
                            className="px-4 py-2 rounded-xl bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] border border-[#00c3ff]/40 text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                          >
                            <FaVolumeUp />
                            <span>
                              {currentlyPlayingKey === extKey
                                ? isPaused
                                  ? 'Resume'
                                  : 'Pause'
                                : count >= 2
                                ? 'Listened (2/2)'
                                : `Listen (${count + 1}/2)`}
                            </span>
                          </button>
                          {currentlyPlayingKey === extKey && (
                            <button
                              onClick={stopAudio}
                              className="p-2 rounded-xl bg-rose-600 text-white text-xs"
                            >
                              <FaStop />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Question Prompt */}
                      <div className="text-base text-white font-medium">{ext.question}</div>

                      {/* 3 Multiple Choice Options */}
                      <div className="grid grid-cols-1 gap-2 pt-1">
                        {ext.options?.map((opt, oIdx) => {
                          const letter = opt.charAt(0);
                          const isSelected = userAnswers[String(ext.number)] === letter;
                          let btnStyle = 'border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-600';

                          if (isSelected) {
                            btnStyle = 'border-[#00c3ff] bg-[#00c3ff]/20 text-white font-bold shadow-md';
                          }

                          if (resItem) {
                            if (resItem.correct_answer === letter) {
                              btnStyle = 'border-emerald-500 bg-emerald-950/40 text-emerald-200 font-bold';
                            } else if (isSelected && !resItem.is_correct) {
                              btnStyle = 'border-rose-500 bg-rose-950/40 text-rose-200';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              disabled={!!result}
                              onClick={() => handleAnswerChange(String(ext.number), letter)}
                              className={`p-3 rounded-xl border text-left text-sm transition-all flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {isSelected && <span className="w-2 h-2 rounded-full bg-[#00c3ff]" />}
                            </button>
                          );
                        })}
                      </div>

                      {resItem && (
                        <div className="pt-2 border-t border-slate-800 text-xs">
                          {resItem.is_correct ? (
                            <span className="text-emerald-400 font-bold flex items-center gap-1">
                              <FaCheckCircle /> Correct
                            </span>
                          ) : (
                            <span className="text-rose-400 font-bold flex items-center gap-1">
                              <FaTimes /> Correct answer: {resItem.correct_answer}
                            </span>
                          )}
                          {resItem.explanation && (
                            <p className="text-slate-400 mt-1 italic">{resItem.explanation}</p>
                          )}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* PART 2: 10 SENTENCE COMPLETION GAPS */}
            {partNumber === 2 && exercise.gaps && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff]">
                  Sentences 1 to 10 (Write 1 to 3 words extracted literally from the audio):
                </h3>

                <div className="space-y-4">
                  {[exercise.gaps[Math.min(currentItemIndex, exercise.gaps.length - 1)]].filter(Boolean).map((g) => {
                    const numStr = String(g.number);
                    const resItem = result?.results.find((r) => r.item_id === numStr);

                    return (
                      <div
                        key={g.number}
                        className={`p-4 rounded-xl border space-y-2 transition-all ${
                          resItem
                            ? resItem.is_correct
                              ? 'bg-emerald-950/20 border-emerald-500/40'
                              : 'bg-rose-950/20 border-rose-500/40'
                            : 'bg-slate-900/80 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs uppercase tracking-wider text-slate-400">
                            Sentence {g.number}
                          </span>
                          {resItem && (
                            <span className="text-xs font-bold">
                              {resItem.is_correct ? (
                                <span className="text-emerald-400 flex items-center gap-1">
                                  <FaCheckCircle /> Correct
                                </span>
                              ) : (
                                <span className="text-rose-400 flex items-center gap-1">
                                  <FaTimes /> Answer: {resItem.correct_answer}
                                </span>
                              )}
                            </span>
                          )}
                        </div>

                        <div className="text-sm md:text-base text-white">{g.prompt}</div>

                        <input
                          type="text"
                          disabled={!!result}
                          placeholder="Type 1 to 3 words..."
                          value={userAnswers[numStr] || ''}
                          onChange={(e) => handleAnswerChange(numStr, e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00c3ff]"
                        />

                        {resItem?.explanation && (
                          <p className="text-xs text-slate-400 italic pt-1">{resItem.explanation}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PART 3: MULTIPLE MATCHING (5 SPEAKERS & 8 STATEMENTS) */}
            {partNumber === 3 && exercise.speakers && exercise.statements && (
              <div className="space-y-6">
                {/* Statements Reference Box */}
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#00c3ff]">
                    Options A to H (Three options are not used):
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-300">
                    {exercise.statements.map((st) => (
                      <div key={st.letter} className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60">
                        <strong className="text-[#00c3ff] mr-2">{st.letter}:</strong>
                        <span>{st.statement}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5 Speakers List with Individual Audio Buttons */}
                <div className="space-y-4">
                  {[exercise.speakers[Math.min(currentItemIndex, exercise.speakers.length - 1)]].filter(Boolean).map((spk) => {
                    const spkKey = `spk_${spk.speaker_id}`;
                    const count = playCounts[spkKey] || 0;
                    const resItem = result?.results.find(
                      (r) => r.item_id === `Speaker ${spk.speaker_id}`
                    );

                    return (
                      <div
                        key={spk.speaker_id}
                        className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                          resItem
                            ? resItem.is_correct
                              ? 'bg-emerald-950/20 border-emerald-500/40'
                              : 'bg-rose-950/20 border-rose-500/40'
                            : 'bg-slate-900/80 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-sm text-white min-w-[5rem]">
                            Speaker {spk.speaker_id}
                          </span>

                          <button
                            disabled={count >= 2 && currentlyPlayingKey !== spkKey}
                            onClick={() => playAudio(spkKey, spk.audio_text, spk.audio_url, spk.voice_gender)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] border border-[#00c3ff]/40 text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                          >
                            <FaVolumeUp />
                            <span>
                              {currentlyPlayingKey === spkKey
                                ? isPaused
                                  ? 'Resume'
                                  : 'Pause'
                                : count >= 2
                                ? 'Listened (2/2)'
                                : `Listen (${count + 1}/2)`}
                            </span>
                          </button>
                        </div>

                        {/* Statement Select */}
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                          <select
                            disabled={!!result}
                            value={userAnswers[String(spk.speaker_id)] || ''}
                            onChange={(e) =>
                              handleAnswerChange(String(spk.speaker_id), e.target.value)
                            }
                            className="w-full sm:w-48 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-[#00c3ff]"
                          >
                            <option value="">Choose Statement...</option>
                            {exercise.statements.map((st) => (
                              <option key={st.letter} value={st.letter}>
                                {st.letter}: {st.statement.slice(0, 35)}...
                              </option>
                            ))}
                          </select>

                          {resItem && (
                            <span className="text-xs font-bold whitespace-nowrap">
                              {resItem.is_correct ? (
                                <span className="text-emerald-400 flex items-center gap-1">
                                  <FaCheckCircle /> Correct
                                </span>
                              ) : (
                                <span className="text-rose-400 flex items-center gap-1">
                                  <FaTimes /> Answer: {resItem.correct_answer}
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PART 4: 7 MULTIPLE CHOICE QUESTIONS */}
            {partNumber === 4 && exercise.questions && (
              <div className="space-y-6">
                {[exercise.questions[Math.min(currentItemIndex, exercise.questions.length - 1)]].filter(Boolean).map((q) => {
                  const numStr = String(q.number);
                  const resItem = result?.results.find((r) => r.item_id === numStr);

                  return (
                    <div
                      key={q.number}
                      className={`p-6 rounded-2xl border space-y-3 transition-all ${
                        resItem
                          ? resItem.is_correct
                            ? 'bg-emerald-950/20 border-emerald-500/40'
                            : 'bg-rose-950/20 border-rose-500/40'
                          : 'bg-slate-900/80 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs uppercase tracking-wider text-slate-400">
                          Question {q.number} of 7
                        </span>
                        {resItem && (
                          <span className="text-xs font-bold">
                            {resItem.is_correct ? (
                              <span className="text-emerald-400 flex items-center gap-1">
                                <FaCheckCircle /> Correct
                              </span>
                            ) : (
                              <span className="text-rose-400 flex items-center gap-1">
                                <FaTimes /> Answer: {resItem.correct_answer}
                              </span>
                            )}
                          </span>
                        )}
                      </div>

                      <div className="text-base text-white font-medium">{q.question}</div>

                      <div className="grid grid-cols-1 gap-2 pt-1">
                        {q.options?.map((opt, oIdx) => {
                          const letter = opt.charAt(0);
                          const isSelected = userAnswers[numStr] === letter;
                          let btnStyle = 'border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-600';

                          if (isSelected) {
                            btnStyle = 'border-[#00c3ff] bg-[#00c3ff]/20 text-white font-bold shadow-md';
                          }

                          if (resItem) {
                            if (resItem.correct_answer === letter) {
                              btnStyle = 'border-emerald-500 bg-emerald-950/40 text-emerald-200 font-bold';
                            } else if (isSelected && !resItem.is_correct) {
                              btnStyle = 'border-rose-500 bg-rose-950/40 text-rose-200';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              disabled={!!result}
                              onClick={() => handleAnswerChange(numStr, letter)}
                              className={`p-3 rounded-xl border text-left text-sm transition-all flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {isSelected && <span className="w-2 h-2 rounded-full bg-[#00c3ff]" />}
                            </button>
                          );
                        })}
                      </div>

                      {resItem?.explanation && (
                        <p className="text-xs text-slate-400 mt-2 italic border-t border-slate-800 pt-2">
                          {resItem.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* PREVIOUS / NEXT QUESTION CONTROLS */}
            {(() => {
              const items =
                partNumber === 1
                  ? exercise.extracts || []
                  : partNumber === 2
                  ? exercise.gaps || []
                  : partNumber === 3
                  ? exercise.speakers || []
                  : exercise.questions || [];
              const totalExpected =
                exercise.expected_total && exercise.expected_total > items.length
                  ? exercise.expected_total
                  : items.length;
              if (totalExpected <= 1) return null;
              const safeIdx = Math.min(currentItemIndex, items.length - 1);
              const currentItem = items[safeIdx];
              const currentKey = currentItem
                ? partNumber === 3
                  ? String(currentItem.speaker_id)
                  : String(currentItem.number)
                : null;
              const isCurrentAnswered = Boolean(currentKey && userAnswers[currentKey]?.toString().trim());
              const isNextDisabled =
                safeIdx >= totalExpected - 1 ||
                (!result && !isCurrentAnswered) ||
                waitingForNext;

              const handleNext = () => {
                if (!result && !isCurrentAnswered) return;
                if (safeIdx + 1 < items.length) {
                  setCurrentItemIndex((prev) => Math.min(items.length - 1, prev + 1));
                } else if (loadingRemaining) {
                  waitingForNextRef.current = true;
                  setWaitingForNext(true);
                }
              };

              return (
                <div className="space-y-3 pt-2">
                  {waitingForNext && (
                    <div className="flex items-center justify-center gap-3 p-3 rounded-xl bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] text-xs font-bold">
                      <span className="w-4 h-4 rounded-full border-2 border-[#00c3ff] border-t-transparent animate-spin" />
                      <span>Preparing remaining exercises and voices...</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      disabled={safeIdx === 0 || waitingForNext}
                      onClick={() => setCurrentItemIndex((prev) => Math.max(0, prev - 1))}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer border border-slate-700"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={isNextDisabled}
                      onClick={handleNext}
                      className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center gap-2"
                    >
                      {waitingForNext ? (
                        <>
                          <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
                          <span>Loading...</span>
                        </>
                      ) : (
                        'Next'
                      )}
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Submission Button */}
            {!result && (
              <div className="flex justify-end pt-4">
                <button
                  disabled={submitting || Object.keys(userAnswers).length === 0}
                  onClick={handleSubmit}
                  className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  {submitting ? 'Scoring Answers...' : 'Submit Listening Answers'}
                  <FaCheckCircle />
                </button>
              </div>
            )}

            {/* POST-SUBMISSION: FULL TRANSCRIPT & DIFFICULT WORD SELECTOR */}
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-[#00c3ff]/40 shadow-2xl space-y-6"
              >
                {/* Result Score */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-2xl font-extrabold text-white">Listening Assessment Completed</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Mistakes logged into your error profile for personalized auditory reviews.
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs uppercase font-extrabold text-slate-400">Score</span>
                    <div className="text-3xl font-black text-[#00c3ff]">
                      {result.score} / {result.total} ({result.percentage}%)
                    </div>
                  </div>
                </div>

                {/* Interactive Transcript */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff]">
                      Click words you couldn&apos;t clearly hear:
                    </h4>
                  </div>

                  {partNumber === 1 && exercise?.extracts?.length > 0 ? (
                    <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
                      {exercise.extracts.map((ext) => {
                        const revKey = `review_ext_${ext.number}`;
                        const isPlayingThis = currentlyPlayingKey === revKey;
                        const text = ext.audio_text || '';
                        return (
                          <div
                            key={ext.number}
                            className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3"
                          >
                            <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-2.5">
                              <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">
                                Extract {ext.number}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    playAudio(revKey, ext.audio_text, ext.audio_url, ext.voice_gender, true)
                                  }
                                  className="px-3.5 py-1.5 rounded-xl bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] border border-[#00c3ff]/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                  <FaVolumeUp />
                                  <span>
                                    {isPlayingThis ? (isPaused ? 'Resume' : 'Pause') : 'Listen'}
                                  </span>
                                </button>
                                {isPlayingThis && (
                                  <button
                                    type="button"
                                    onClick={stopAudio}
                                    className="p-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs cursor-pointer"
                                  >
                                    <FaStop />
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="text-sm text-slate-300 leading-loose select-none">
                              {text.split(/\s+/).filter(Boolean).map((word, wIdx) => {
                                const cleanWord = word.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
                                const isMarked = markedDifficultWords.includes(cleanWord);
                                return (
                                  <span
                                    key={wIdx}
                                    onClick={() => toggleDifficultWord(cleanWord)}
                                    className={`cursor-pointer px-1 py-0.5 rounded transition-colors inline-block mr-1 ${
                                      isMarked
                                        ? 'bg-[#00c3ff] text-slate-950 font-black shadow-sm'
                                        : 'hover:bg-[#00c3ff]/20 hover:text-white'
                                    }`}
                                  >
                                    {word}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-slate-300 leading-loose max-h-72 overflow-y-auto select-none">
                      {result.script.split(/\s+/).map((word, wIdx) => {
                        const cleanWord = word.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
                        const isMarked = markedDifficultWords.includes(cleanWord);

                        return (
                          <span
                            key={wIdx}
                            onClick={() => toggleDifficultWord(cleanWord)}
                            className={`cursor-pointer px-1 py-0.5 rounded transition-colors inline-block mr-1 ${
                              isMarked
                                ? 'bg-[#00c3ff] text-slate-950 font-black shadow-sm'
                                : 'hover:bg-[#00c3ff]/20 hover:text-white'
                            }`}
                          >
                            {word}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Marked Words Badges and Save Action */}
                {markedDifficultWords.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-wrap gap-2">
                      {markedDifficultWords.map((mw, mIdx) => (
                        <span
                          key={mIdx}
                          className="px-3 py-1 rounded-full bg-[#00c3ff]/20 text-[#00c3ff] border border-[#00c3ff]/40 text-xs font-bold flex items-center gap-1.5"
                        >
                          <span>{mw}</span>
                          <button
                            onClick={() => toggleDifficultWord(mw)}
                            className="hover:text-white text-xs"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        disabled={savingWords}
                        onClick={handleSaveDifficultWords}
                        className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2"
                      >
                        {savingWords ? 'Saving...' : 'Save Marked Words to Error Profile'}
                      </button>

                      {wordsSavedSuccess && (
                        <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                          <FaCheckCircle /> Saved for future adaptive listening exercises!
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-between pt-4 border-t border-slate-800">
                  <button
                    onClick={() => loadExercise(mode)}
                    className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all"
                  >
                    Try Another Listening Exercise
                  </button>

                  <button
                    onClick={() => navigate('/app/exam')}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg transition-all"
                  >
                    Return to Exam Menu
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
