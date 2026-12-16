import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import {
  FaCheckCircle,
  FaTimes,
  FaRedo,
  FaArrowRight,
  FaFilter,
  FaPlay,
  FaExclamationTriangle,
  FaLayerGroup,
  FaBookOpen,
  FaTrophy
} from 'react-icons/fa';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import { TRAPS_ROADMAP_PILLARS } from '../../data/trapsRoadmapData';
import TheoryView from '../../components/grammar/TheoryView';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';

export default function TrapsPracticePage() {
  const navigate = useNavigate();

  // Menu view tab: 'roadmap' | 'setup' | 'errors'
  const [menuTab, setMenuTab] = useState('roadmap');
  const [selectedPillar, setSelectedPillar] = useState(null);

  // Traps summary & errors data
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

  // Filters & session count
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sessionSize, setSessionSize] = useState(10);
  const [startingSession, setStartingSession] = useState(false);
  const [sessionNotice, setSessionNotice] = useState('');

  // Exercise Session State
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionTraps, setSessionTraps] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [sessionResults, setSessionResults] = useState([]);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [lastSessionMode, setLastSessionMode] = useState('adaptive');

  useEffect(() => {
    loadInitialData();
  }, []);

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

  // Start Exercise Session using adaptive bank selection
  const startSession = async (mode = 'adaptive', overrideCategory = null) => {
    try {
      setStartingSession(true);
      setSessionNotice('');
      const categoryToUse = overrideCategory !== null ? overrideCategory : selectedCategory;
      let pool = await adaptiveAiService.getAdaptiveTrapsSession({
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

  // Generate options (correct answer + common mistakes)
  const currentOptions = useMemo(() => {
    if (!currentTrap) return [];
    const correct = currentTrap.correct_answer;
    const mistakes = currentTrap.common_mistakes || [];
    const set = new Set([correct, ...mistakes]);
    const arr = Array.from(set);
    return arr.sort(() => 0.5 - Math.random());
  }, [currentTrap]);

  // Handle Answer Submission & Save to DB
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

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
        <div className="flex w-full md:w-auto justify-between items-center">
          <button
            onClick={() => {
              if (sessionActive && !sessionFinished) {
                if (confirm('Do you want to exit the current traps session?')) {
                  setSessionActive(false);
                }
              } else {
                navigate('/app/dashboard');
              }
            }}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs cursor-pointer"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            {sessionActive ? 'Back to Menu' : 'Dashboard'}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <h1 className="text-xl md:text-2xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] flex items-center gap-2">
            Grammar <span className="text-[#00c3ff]">Traps Training</span>
          </h1>
        </div>

        <div className="w-24 hidden md:block" />
      </header>

      {/* Main Container */}
      <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-8 relative z-10">

        {/* VIEW 1: SESSION FINISHED (SUMMARY) */}
        {sessionFinished ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 md:p-10 rounded-[32px] bg-[#0e0c1d]/90 border border-[#00c3ff]/30 shadow-2xl space-y-8"
          >
            <div className="text-center space-y-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-wider border border-emerald-500/40">
                Session Completed
              </span>
              <h2 className="text-3xl font-black text-white">Your Training Results</h2>
              <p className="text-sm text-slate-300">
                Your answers and mistakes have been saved to the database for your learning profile.
              </p>
            </div>

            {/* Score Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Correct</span>
                <p className="text-3xl font-black text-emerald-400 mt-1">
                  {sessionResults.filter((r) => r.isCorrect).length} / {sessionResults.length}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Accuracy</span>
                <p className="text-3xl font-black text-[#00c3ff] mt-1">
                  {sessionResults.length > 0
                    ? Math.round((sessionResults.filter((r) => r.isCorrect).length / sessionResults.length) * 100)
                    : 0}
                  %
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Errors Logged in DB</span>
                <p className="text-3xl font-black text-rose-400 mt-1">
                  {sessionResults.filter((r) => !r.isCorrect).length}
                </p>
              </div>
            </div>

            {/* Review List */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Breakdown by Trap Practiced:
              </h4>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                {sessionResults.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                      item.isCorrect
                        ? 'bg-emerald-950/20 border-emerald-500/30'
                        : 'bg-rose-950/20 border-rose-500/30'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white font-mono">
                          {item.trap.trap_prompt}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">
                          ({item.trap.level})
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        <span className="font-bold">Your answer:</span> "{item.userAnswer}" ·{' '}
                        <span className="font-bold text-emerald-400">Correct:</span> "{item.trap.correct_answer}"
                      </p>
                      <p className="text-[11px] text-slate-400 italic">{item.trap.explanation}</p>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      {item.isCorrect ? (
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                          <FaCheckCircle /> Correct
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
                          <FaTimes /> Saved in DB
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setSessionActive(false)}
                className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Back to Traps Menu
              </button>
              <button
                onClick={() => startSession(lastSessionMode)}
                className="px-6 py-3 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,195,255,0.3)]"
              >
                <FaRedo />
                <span>Practice Again</span>
              </button>
            </div>
          </motion.div>
        ) : sessionActive && currentTrap ? (
          /* VIEW 2: ACTIVE PRACTICE SESSION (STEP BY STEP) */
          <div className="space-y-6">
            {/* Top Stepper Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff] px-3 py-1 rounded-full bg-[#00c3ff]/10 border border-[#00c3ff]/30">
                  Trap {currentIndex + 1} of {sessionTraps.length}
                </span>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${difficultyBadge(currentTrap.level).color}`}
                >
                  {difficultyBadge(currentTrap.level).label}
                </span>
              </div>

              <span className="text-xs text-slate-400 font-mono">
                Category: {currentTrap.category.replace('_', ' ')}
              </span>
            </div>

            {/* Progress line */}
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <motion.div
                animate={{ width: `${((currentIndex + 1) / sessionTraps.length) * 100}%` }}
                className="bg-gradient-to-r from-[#00c3ff] to-cyan-400 h-full"
              />
            </div>

            {/* Trap Exercise Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTrap.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="p-6 md:p-10 rounded-[28px] bg-[#0e0c1d]/90 border border-slate-800 shadow-2xl space-y-6"
              >
                {/* Prompt Header */}
                <div className="space-y-2">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    Linguistic Challenge / Common Trap:
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-white">
                    {currentTrap.trap_prompt}
                  </h3>
                  <p className="text-xs text-slate-300">
                    Select the correct option and avoid the common interference mistake.
                  </p>
                </div>

                {/* Options List */}
                <div className="grid grid-cols-1 gap-3">
                  {currentOptions.map((opt, oIdx) => {
                    const isChosen = selectedOption === opt;
                    const isRightAnswer = opt.trim().toLowerCase() === currentTrap.correct_answer.trim().toLowerCase();

                    let optionStyle =
                      'bg-slate-900/90 border-slate-700/80 text-white hover:border-[#00c3ff] hover:bg-slate-850';

                    if (hasAnswered) {
                      if (isRightAnswer) {
                        optionStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-300 font-bold';
                      } else if (isChosen) {
                        optionStyle = 'bg-rose-950/60 border-rose-500 text-rose-300 font-bold';
                      } else {
                        optionStyle = 'bg-slate-900/40 border-slate-800 text-slate-500 opacity-60';
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        disabled={hasAnswered}
                        onClick={() => handleSelectOption(opt)}
                        className={`p-4 md:p-5 rounded-2xl border text-left text-sm md:text-base font-semibold transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                      >
                        <span>{opt}</span>
                        {hasAnswered && isRightAnswer && (
                          <FaCheckCircle className="text-emerald-400 text-lg shrink-0" />
                        )}
                        {hasAnswered && isChosen && !isRightAnswer && (
                          <FaTimes className="text-rose-400 text-lg shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback Panel */}
                <AnimatePresence>
                  {hasAnswered && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className={`p-5 rounded-2xl border space-y-2 ${
                        selectedOption?.trim().toLowerCase() === currentTrap.correct_answer.trim().toLowerCase()
                          ? 'bg-emerald-950/30 border-emerald-500/40'
                          : 'bg-rose-950/30 border-rose-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-wider">
                          {selectedOption?.trim().toLowerCase() === currentTrap.correct_answer.trim().toLowerCase() ? (
                            <span className="text-emerald-400 flex items-center gap-1.5">
                              <FaCheckCircle /> Correct Answer
                            </span>
                          ) : (
                            <span className="text-rose-400 flex items-center gap-1.5">
                              <FaTimes /> Error Logged in Database
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          ID: #{currentTrap.id}
                        </span>
                      </div>

                      <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
                        {currentTrap.explanation}
                      </p>

                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={handleNextTrap}
                          className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,195,255,0.3)]"
                        >
                          <span>
                            {currentIndex < sessionTraps.length - 1 ? 'Next Trap' : 'View Results'}
                          </span>
                          <FaArrowRight />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          /* VIEW 3: TRAPS ROADMAP, PRACTICE SETUP & MY ERRORS */
          <div className="space-y-8">
            {/* Section Switcher Tabs */}
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl max-w-xl mx-auto">
              <button
                onClick={() => {
                  setMenuTab('roadmap');
                }}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  menuTab === 'roadmap'
                    ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FaBookOpen className="text-[11px]" />
                <span>Theory Roadmap</span>
              </button>

              <button
                onClick={() => {
                  setSelectedPillar(null);
                  setMenuTab('setup');
                }}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  menuTab === 'setup'
                    ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FaPlay className="text-[10px]" />
                <span>Practice</span>
              </button>

              <button
                onClick={() => {
                  setSelectedPillar(null);
                  setMenuTab('errors');
                  refreshErrors();
                }}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  menuTab === 'errors'
                    ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                    : 'text-slate-400 hover:text-[#00c3ff]'
                }`}
              >
                <FaExclamationTriangle className="text-[11px]" />
                <span>My Errors ({errorLogs.length})</span>
              </button>
            </div>

            {menuTab === 'roadmap' ? (
              selectedPillar ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setSelectedPillar(null)}
                      className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#a0a0a0] hover:text-[#00c3ff] transition-colors cursor-pointer"
                    >
                      <GrPrevious /> Back to Traps Roadmap
                    </button>
                    <span className="text-xs font-bold text-[#00c3ff] px-3 py-1 rounded-full bg-[#00c3ff]/10 border border-[#00c3ff]/30">
                      {selectedPillar.level_range}
                    </span>
                  </div>

                  <TheoryView
                    theory={selectedPillar}
                    onContinueToExercises={() => {
                      const cat = selectedPillar.practice_category || 'all';
                      setSelectedCategory(cat);
                      setSelectedPillar(null);
                      setMenuTab('setup');
                      startSession('adaptive', cat);
                    }}
                  />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Single Mastered Traps Stat Card */}
                  <div className="flex justify-center">
                    <div className="w-full max-w-sm p-5 rounded-2xl bg-[#0e0c1d]/85 border border-emerald-500/30 flex items-center justify-between shadow-lg">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">
                          Mastered Traps
                        </span>
                        <p className="text-3xl font-black text-white mt-1">
                          {loading ? '...' : summary.mastered}
                        </p>
                        <span className="text-[11px] text-slate-400">2+ consecutive hits</span>
                      </div>
                      <FaTrophy className="text-emerald-400/60 text-3xl" />
                    </div>
                  </div>

                  <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0b1e36] via-[#071320] to-[#0f2338] border border-[#00c3ff]/30 space-y-2">
                    <h2 className="text-xl md:text-2xl font-black text-white">
                      Grammar Traps Roadmap (English Theory)
                    </h2>
                    <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-2xl">
                      Learn the rules behind every common English trap before starting exercises. Select any pillar below to study interactive concept slides in English.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {TRAPS_ROADMAP_PILLARS.map((pillar, idx) => {
                      const rulesCount = pillar.concepts.reduce(
                        (sum, c) => sum + (c.rules?.length || 0),
                        0
                      );

                      return (
                        <motion.div
                          key={pillar.topic_slug}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="p-5 md:p-6 rounded-2xl bg-[#0e0c1d]/80 border border-white/10 hover:border-[#00c3ff]/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-11 h-11 rounded-xl bg-[#00c3ff]/15 border border-[#00c3ff]/40 text-[#00c3ff] font-black text-sm flex items-center justify-center shrink-0">
                              {pillar.order_index}
                            </div>
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base md:text-lg font-bold text-white">
                                  {pillar.title}
                                </h3>
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-[#00c3ff] border border-slate-700">
                                  {pillar.level_range}
                                </span>
                                <span className="text-[10px] font-semibold text-slate-400">
                                  {rulesCount} rules
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                                {pillar.summary}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <button
                              onClick={() => setSelectedPillar(pillar)}
                              className="px-4 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
                            >
                              <FaBookOpen />
                              <span>Read Theory</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCategory(pillar.practice_category || 'all');
                                setMenuTab('setup');
                              }}
                              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all flex items-center gap-2 cursor-pointer"
                            >
                              <FaPlay className="text-[10px] text-[#00c3ff]" />
                              <span>Practice</span>
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )
            ) : menuTab === 'setup' ? (
              <div className="space-y-6">
                {/* Single Mastered Traps Stat Card */}
                <div className="flex justify-center">
                  <div className="w-full max-w-sm p-5 rounded-2xl bg-[#0e0c1d]/85 border border-emerald-500/30 flex items-center justify-between shadow-lg">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">
                        Mastered Traps
                      </span>
                      <p className="text-3xl font-black text-white mt-1">
                        {loading ? '...' : summary.mastered}
                      </p>
                      <span className="text-[11px] text-slate-400">2+ consecutive hits</span>
                    </div>
                    <FaTrophy className="text-emerald-400/60 text-3xl" />
                  </div>
                </div>

                {/* Filter & Start Configuration Card */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 md:p-8 rounded-[28px] bg-gradient-to-r from-[#0b1e36] via-[#071320] to-[#0f2338] border border-[#00c3ff]/30 shadow-[0_0_30px_rgba(0,195,255,0.12)] space-y-5"
                >
                  <div className="space-y-2">
                    <h2 className="text-2xl md:text-3xl font-black text-white">
                      Smart Grammar Traps Session
                    </h2>
                    <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
                      Choose your filters and press Start. The system selects a focused batch of traps tailored to your progress.
                    </p>
                  </div>

                  {/* Filters */}
                  <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                      <FaFilter className="text-[#00c3ff]" />
                      <span>Session Filters & Size</span>
                    </div>

                    <div className="flex flex-col gap-4">
                      {/* Level Filter */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs text-slate-400 mr-1">Level:</span>
                        {['all', 'A1', 'A2', 'B1', 'B2', 'C1'].map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => { setSelectedLevel(lvl); setSessionNotice(''); }}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              selectedLevel === lvl
                                ? 'bg-[#00c3ff] text-slate-950 shadow-sm'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {lvl === 'all' ? 'All Levels' : lvl}
                          </button>
                        ))}
                      </div>

                      {/* Category Filter */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs text-slate-400 mr-1">Category:</span>
                        {[
                          { id: 'all', label: 'All' },
                          { id: 'subject_verb_agreement', label: 'Agreement' },
                          { id: 'preposition', label: 'Prepositions' },
                          { id: 'false_friend', label: 'False Friends' },
                          { id: 'collocation', label: 'Collocations' },
                          { id: 'transformation', label: 'Transformations' },
                          { id: 'confusable', label: 'Confusables' }
                        ].map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => { setSelectedCategory(cat.id); setSessionNotice(''); }}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              selectedCategory === cat.id
                                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>

                      {/* Session Size */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs text-slate-400 mr-1 flex items-center gap-1">
                          <FaLayerGroup className="text-[#00c3ff]" /> Exercises per session:
                        </span>
                        {[5, 10, 15].map((count) => (
                          <button
                            key={count}
                            onClick={() => setSessionSize(count)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              sessionSize === count
                                ? 'bg-[#00c3ff] text-slate-950 shadow-sm'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {count}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {sessionNotice && (
                    <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-xs text-rose-200">
                      {sessionNotice}
                    </div>
                  )}

                  {/* Quick Start Buttons */}
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      disabled={startingSession}
                      onClick={() => startSession('adaptive')}
                      className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,195,255,0.4)] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <FaPlay />
                      <span>{startingSession ? 'Selecting...' : 'Start Practice'}</span>
                    </button>

                    <button
                      disabled={startingSession}
                      onClick={() => startSession('errors_only')}
                      className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <FaRedo className="text-rose-400" />
                      <span>Practice Previous Mistakes</span>
                    </button>
                  </div>
                </motion.div>
              </div>
            ) : (
              /* MY ERRORS SECTION (Shared ErrorReviewPanel) */
              <ErrorReviewPanel
                title="Recorded Traps Mistakes"
                subtitle="Mistakes saved from your previous Grammar Traps sessions."
                errors={errorLogs}
                loading={loadingErrors}
                emptyTitle="No recorded errors yet"
                emptyMessage="Complete a traps practice session and any mistakes will appear here for focused review."
                ctaLabel="Practice Missed Traps"
                onPracticeErrors={() => startSession('errors_only')}
                starting={startingSession}
                getPrompt={(log) => log.exercise_data?.trap_prompt || log.word_name || `Trap #${log.trap_id || log.id}`}
                getLevel={(log) => log.exercise_data?.level}
                getCategory={(log) => log.exercise_data?.category || log.error_category}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
