import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import {
  FaBookOpen,
  FaPencilAlt,
  FaBullseye,
  FaCheckCircle,
  FaRedo,
  FaArrowRight,
  FaArrowLeft,
  FaInfoCircle,
  FaExclamationTriangle,
  FaPlay
} from 'react-icons/fa';

import { roadmapService } from '../../services/roadmapService';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import TheoryView from '../../components/grammar/TheoryView';
import QuestionCard from '../../components/grammar/QuestionCard';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';

export default function GrammarTopicPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('theory'); // 'theory' | 'study' | 'practice' | 'errors'
  const [loading, setLoading] = useState(true);
  const [theory, setTheory] = useState(null);

  // Study Mode State (One-by-one step index)
  const [studyStarted, setStudyStarted] = useState(false);
  const [studyQuestions, setStudyQuestions] = useState([]);
  const [studyAnswers, setStudyAnswers] = useState({});
  const [studyIndex, setStudyIndex] = useState(0);

  // Practice Mode State (One-by-one step index)
  const [practiceStarted, setPracticeStarted] = useState(false);
  const [practiceQuestions, setPracticeQuestions] = useState([]);
  const [practiceAnswers, setPracticeAnswers] = useState({});
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceSubmitting, setPracticeSubmitting] = useState(false);
  const [practiceResult, setPracticeResult] = useState(null);
  const [resultReviewIndex, setResultReviewIndex] = useState(0);

  // Topic Error Logs State
  const [topicErrors, setTopicErrors] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  useEffect(() => {
    setStudyStarted(false);
    setStudyQuestions([]);
    setPracticeStarted(false);
    setPracticeQuestions([]);
    setPracticeResult(null);
    loadTopicData();
  }, [slug]);

  const loadTopicData = async () => {
    try {
      setLoading(true);
      const data = await roadmapService.getTopicTheory(slug);
      setTheory(data);
    } catch (err) {
      console.error('Failed to load topic theory:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load Study Exercises
  const loadStudyExercises = async () => {
    try {
      setLoading(true);
      setStudyAnswers({});
      setStudyIndex(0);
      const res = await roadmapService.getStudyExercises(slug, 10);
      setStudyQuestions(res.questions || []);
      setStudyStarted(true);
    } catch (err) {
      console.error('Failed to load study exercises:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load Adaptive Practice Exercises
  const loadPracticeExercises = async (errorsOnly = false) => {
    try {
      setLoading(true);
      setPracticeResult(null);
      setPracticeAnswers({});
      setPracticeIndex(0);
      setResultReviewIndex(0);
      const res = await roadmapService.getAdaptivePractice(slug, 10, errorsOnly);
      setPracticeQuestions(res.questions || []);
      setPracticeStarted(true);
    } catch (err) {
      console.error('Failed to load practice exercises:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadTopicErrors = async () => {
    try {
      setLoadingErrors(true);
      const logs = await adaptiveAiService.getErrorLogs('grammar_roadmap', 50);
      setTopicErrors((logs || []).filter((l) => l.error_category === slug));
    } catch (err) {
      console.error('Failed to load topic errors:', err);
    } finally {
      setLoadingErrors(false);
    }
  };

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    if (tab === 'errors') {
      loadTopicErrors();
    }
  };

  // Submit Adaptive Practice
  const handleSubmitPractice = async () => {
    const formatted = Object.entries(practiceAnswers)
      .filter(([, val]) => String(val || '').trim() !== '')
      .map(([qId, val]) => ({
        question_id: parseInt(qId),
        user_answer: val
      }));

    const minRequired = Math.min(5, practiceQuestions.length);
    if (formatted.length < minRequired) return;

    try {
      setPracticeSubmitting(true);
      const res = await roadmapService.submitPractice(slug, formatted);
      setPracticeResult(res);
      setResultReviewIndex(0);
    } catch (err) {
      console.error('Failed to submit practice:', err);
    } finally {
      setPracticeSubmitting(false);
    }
  };

  const currentStudyQ = studyQuestions[studyIndex];
  const currentPracticeQ = practiceQuestions[practiceIndex];

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
        <div className="flex w-full md:w-auto justify-between items-center">
          <button
            onClick={() => navigate('/app/grammar/roadmap')}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Roadmap
          </button>
        </div>

        <h1 className="text-lg md:text-xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] text-center line-clamp-1 max-w-md">
          {theory?.title || 'Grammar Pillar'}
        </h1>

        <div className="w-24 hidden md:block" />
      </header>

      {/* Main Tabs Navigation */}
      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 pt-6 relative z-10">
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl max-w-xl mx-auto">
          <button
            onClick={() => handleTabSwitch('theory')}
            className={`flex-1 py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'theory'
                ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaBookOpen />
            <span>Theory</span>
          </button>

          <button
            onClick={() => handleTabSwitch('study')}
            className={`flex-1 py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'study'
                ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaPencilAlt />
            <span>Exercises</span>
          </button>

          <button
            onClick={() => handleTabSwitch('practice')}
            className={`flex-1 py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'practice'
                ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaBullseye />
            <span>Practice</span>
          </button>

          <button
            onClick={() => handleTabSwitch('errors')}
            className={`flex-1 py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'errors'
                ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)]'
                : 'text-slate-400 hover:text-[#00c3ff]'
            }`}
          >
            <FaExclamationTriangle />
            <span>My Errors</span>
          </button>
        </div>
      </div>

      {/* Tab Contents */}
      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-8 relative z-10">
        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-3">
            <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Loading content...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* ============================================================== */}
            {/* TAB 1: THEORY SLIDESHOW VIEW */}
            {/* ============================================================== */}
            {activeTab === 'theory' && (
              <motion.div
                key="theory"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <TheoryView
                  theory={theory}
                  onContinueToExercises={() => handleTabSwitch('study')}
                />
              </motion.div>
            )}

            {/* ============================================================== */}
            {/* TAB 2: STUDY EXERCISES (ONE BY ONE) */}
            {/* ============================================================== */}
            {activeTab === 'study' && (
              <motion.div
                key="study"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* Clean Info Banner (No Emojis, Strict App Colors) */}
                <div className="p-4 rounded-2xl bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-slate-200 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FaInfoCircle className="text-[#00c3ff] text-sm shrink-0" />
                    <span>
                      <strong className="text-white">Study Mode:</strong> Practice applying the theory freely. Errors in this mode are not saved to your error record.
                    </span>
                  </div>
                  <button
                    onClick={loadStudyExercises}
                    className="flex items-center gap-1 font-bold text-[#00c3ff] hover:underline ml-3 shrink-0"
                  >
                    <FaRedo /> New Batch
                  </button>
                </div>

                {!studyStarted ? (
                  <div className="p-8 md:p-10 rounded-3xl bg-slate-900/80 border border-[#00c3ff]/30 text-center space-y-5 shadow-xl">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#00c3ff]/15 text-[#00c3ff] text-[11px] font-black uppercase tracking-wider border border-[#00c3ff]/30">
                      Study Bank Session
                    </span>
                    <h2 className="text-2xl font-black text-white">
                      {theory?.title || 'Grammar'} · Guided Exercises
                    </h2>
                    <p className="text-xs md:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                      Exercises are selected on demand from the topic question bank so you can practice one question at a time without penalty.
                    </p>
                    <button
                      onClick={loadStudyExercises}
                      className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all inline-flex items-center gap-2 cursor-pointer"
                    >
                      <FaPlay />
                      <span>Start Exercises</span>
                    </button>
                  </div>
                ) : studyQuestions.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
                    No study exercises available for this topic yet.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Step Navigation Bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">
                          Exercise {studyIndex + 1} of {studyQuestions.length}
                        </span>
                      </div>

                      {/* Question Selector Pills */}
                      <div className="flex items-center gap-1.5 flex-wrap justify-center">
                        {studyQuestions.map((q, idx) => {
                          const isCurrent = idx === studyIndex;
                          const hasAnswer = !!studyAnswers[q.id];
                          return (
                            <button
                              key={q.id}
                              onClick={() => setStudyIndex(idx)}
                              className={`w-7 h-7 rounded-lg text-xs font-extrabold transition-all border ${
                                isCurrent
                                  ? 'bg-[#00c3ff] text-slate-950 border-[#00c3ff] shadow-md'
                                  : hasAnswer
                                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Active Question Card */}
                    {currentStudyQ && (
                      <motion.div
                        key={currentStudyQ.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                      >
                        <QuestionCard
                          question={currentStudyQ}
                          questionNumber={studyIndex + 1}
                          totalQuestions={studyQuestions.length}
                          userAnswer={studyAnswers[currentStudyQ.id] || ''}
                          onChangeAnswer={(val) =>
                            setStudyAnswers((prev) => ({ ...prev, [currentStudyQ.id]: val }))
                          }
                        />
                      </motion.div>
                    )}

                    {/* Step Controls (Previous / Next / Finish) */}
                    <div className="flex items-center justify-between pt-2">
                      <button
                        disabled={studyIndex === 0}
                        onClick={() => setStudyIndex((prev) => Math.max(0, prev - 1))}
                        className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-2 border border-slate-700"
                      >
                        <FaArrowLeft />
                        <span>Previous</span>
                      </button>

                      {studyIndex < studyQuestions.length - 1 ? (
                        <button
                          onClick={() => setStudyIndex((prev) => Math.min(studyQuestions.length - 1, prev + 1))}
                          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg transition-all flex items-center gap-2"
                        >
                          <span>Next Exercise</span>
                          <FaArrowRight />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleTabSwitch('practice')}
                          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg transition-all flex items-center gap-2"
                        >
                          <span>Proceed to Practice</span>
                          <FaCheckCircle />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ============================================================== */}
            {/* TAB 3: ADAPTIVE PRACTICE (ONE BY ONE) */}
            {/* ============================================================== */}
            {activeTab === 'practice' && (
              <motion.div
                key="practice"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* Clean Info Banner (No Emojis, No Amber) */}
                <div className="p-4 rounded-2xl bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-slate-200 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FaBullseye className="text-[#00c3ff] text-sm shrink-0" />
                    <span>
                      <strong className="text-white">Adaptive Practice Mode:</strong> Questions selected based on your error history (40/30/30 algorithm). Mistakes are saved to improve your learning profile.
                    </span>
                  </div>
                  <button
                    onClick={() => loadPracticeExercises(false)}
                    className="flex items-center gap-1 font-bold text-[#00c3ff] hover:underline ml-3 shrink-0"
                  >
                    <FaRedo /> Refresh
                  </button>
                </div>

                {!practiceStarted && !practiceResult ? (
                  <div className="p-8 md:p-10 rounded-3xl bg-slate-900/80 border border-[#00c3ff]/30 text-center space-y-5 shadow-xl">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#00c3ff]/15 text-[#00c3ff] text-[11px] font-black uppercase tracking-wider border border-[#00c3ff]/30">
                      40/30/30 Adaptive Algorithm
                    </span>
                    <h2 className="text-2xl font-black text-white">
                      {theory?.title || 'Grammar'} · Sample Practice
                    </h2>
                    <p className="text-xs md:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                      Try a quick sample from the question bank (40% new items, 30% due for review, 30% past mistakes), or open the full Grammar Practice menu with interactive matching, ordering, and AI exercises.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <button
                        onClick={() => loadPracticeExercises(false)}
                        className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        <FaPlay />
                        <span>Start Sample Practice</span>
                      </button>
                      <button
                        onClick={() =>
                          navigate('/app/grammar', {
                            state: {
                              preselectedTopicId: slug,
                              selectedLanguage: 'en',
                              selectedMode: 'no_ai'
                            }
                          })
                        }
                        className="px-6 py-3.5 rounded-xl bg-[#00c3ff]/15 hover:bg-[#00c3ff]/25 text-[#00c3ff] font-black text-xs uppercase tracking-wider border border-[#00c3ff]/40 transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>More Exercises</span>
                        <FaArrowRight />
                      </button>
                      <button
                        onClick={() => handleTabSwitch('errors')}
                        className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all inline-flex items-center gap-2 cursor-pointer"
                      >
                        <FaExclamationTriangle className="text-rose-400" />
                        <span>View Topic Errors</span>
                      </button>
                    </div>
                  </div>
                ) : practiceResult ? (
                  /* ========================================================== */
                  /* PRACTICE RESULTS VIEW (ONE BY ONE REVIEW) */
                  /* ========================================================== */
                  <div className="space-y-6">
                    {/* Score Banner */}
                    <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-[#00c3ff]/40 shadow-xl text-center space-y-3">
                      <h3 className="text-2xl font-extrabold text-white">
                        Practice Session Completed
                      </h3>
                      <div className="text-4xl md:text-5xl font-black text-[#00c3ff]">
                        {practiceResult.score} / {practiceResult.total}
                      </div>
                      <p className="text-sm text-slate-300">
                        Accuracy: <strong className="text-white">{practiceResult.percentage}%</strong> · Topic Mastery:{' '}
                        <strong className="text-[#00c3ff]">{Math.round(practiceResult.mastery_score * 100)}%</strong>
                      </p>
                      {practiceResult.new_status === 'mastered' && (
                        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 font-bold text-sm inline-flex items-center gap-2">
                          <FaCheckCircle className="text-emerald-400 text-lg" />
                          <span>Pillar Mastered! Progress updated in your roadmap.</span>
                        </div>
                      )}
                    </div>

                    {/* Step-by-Step Question Review Navigation */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Reviewing Question {resultReviewIndex + 1} of {practiceQuestions.length}
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap justify-center">
                        {practiceQuestions.map((q, idx) => {
                          const resItem = practiceResult.results.find((r) => r.question_id === q.id);
                          const isCorrect = resItem?.is_correct;
                          const isCurrent = idx === resultReviewIndex;

                          return (
                            <button
                              key={q.id}
                              onClick={() => setResultReviewIndex(idx)}
                              className={`w-7 h-7 rounded-lg text-xs font-black transition-all border ${
                                isCurrent
                                  ? 'ring-2 ring-white scale-105'
                                  : ''
                              } ${
                                isCorrect
                                  ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300'
                                  : 'bg-rose-950/50 border-rose-500 text-rose-300'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Detailed Card for the Selected Review Question */}
                    {practiceQuestions[resultReviewIndex] && (
                      <motion.div
                        key={practiceQuestions[resultReviewIndex].id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <QuestionCard
                          question={practiceQuestions[resultReviewIndex]}
                          questionNumber={resultReviewIndex + 1}
                          totalQuestions={practiceQuestions.length}
                          userAnswer={practiceAnswers[practiceQuestions[resultReviewIndex].id] || ''}
                          onChangeAnswer={() => {}}
                          disabled={true}
                          resultFeedback={practiceResult.results.find(
                            (r) => r.question_id === practiceQuestions[resultReviewIndex].id
                          )}
                        />
                      </motion.div>
                    )}

                    {/* Review Controls */}
                    <div className="flex items-center justify-between pt-2">
                      <button
                        disabled={resultReviewIndex === 0}
                        onClick={() => setResultReviewIndex((prev) => Math.max(0, prev - 1))}
                        className="px-4 py-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-slate-300 font-semibold text-xs disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-2 border border-slate-700/70"
                      >
                        <FaArrowLeft className="text-[10px]" />
                        <span>Previous Question</span>
                      </button>

                      <button
                        disabled={resultReviewIndex === practiceQuestions.length - 1}
                        onClick={() => setResultReviewIndex((prev) => Math.min(practiceQuestions.length - 1, prev + 1))}
                        className="px-4 py-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-slate-300 font-semibold text-xs disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-2 border border-slate-700/70"
                      >
                        <span>Next Question</span>
                        <FaArrowRight className="text-[10px]" />
                      </button>
                    </div>

                    {/* Session Next-Step Actions (Visually Separated) */}
                    <div className="mt-8 p-5 rounded-2xl bg-slate-900/95 border border-[#00c3ff]/25 shadow-lg space-y-3">
                      <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 text-center sm:text-left">
                        What would you like to do next?
                      </p>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <button
                          onClick={() => loadPracticeExercises(false)}
                          className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider border border-slate-600 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <FaRedo className="text-[#00c3ff]" />
                          <span>Try Another Sample Set</span>
                        </button>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                          <button
                            onClick={() =>
                              navigate('/app/grammar', {
                                state: {
                                  preselectedTopicId: slug,
                                  selectedLanguage: 'en',
                                  selectedMode: 'no_ai'
                                }
                              })
                            }
                            className="px-5 py-3 rounded-xl bg-[#00c3ff]/15 hover:bg-[#00c3ff]/25 text-[#00c3ff] border border-[#00c3ff]/40 font-black text-xs uppercase tracking-wider transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>More Exercises</span>
                            <FaArrowRight />
                          </button>

                          <button
                            onClick={() => navigate('/app/grammar/roadmap')}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <span>Return to Roadmap</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : practiceQuestions.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
                    No practice exercises currently loaded.
                  </div>
                ) : (
                  /* ========================================================== */
                  /* ACTIVE PRACTICE QUESTIONS (ONE BY ONE) */
                  /* ========================================================== */
                  <div className="space-y-6">
                    {/* Step Navigation Bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl">
                      <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">
                        Question {practiceIndex + 1} of {practiceQuestions.length}
                      </span>

                      {/* Question Selector Pills */}
                      <div className="flex items-center gap-1.5 flex-wrap justify-center">
                        {practiceQuestions.map((q, idx) => {
                          const isCurrent = idx === practiceIndex;
                          const hasAnswer = !!practiceAnswers[q.id];
                          return (
                            <button
                              key={q.id}
                              onClick={() => setPracticeIndex(idx)}
                              className={`w-7 h-7 rounded-lg text-xs font-extrabold transition-all border ${
                                isCurrent
                                  ? 'bg-[#00c3ff] text-slate-950 border-[#00c3ff] shadow-md'
                                  : hasAnswer
                                  ? 'bg-[#00c3ff]/20 border-[#00c3ff]/40 text-[#00c3ff]'
                                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Active Question Card */}
                    {currentPracticeQ && (
                      <motion.div
                        key={currentPracticeQ.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                      >
                        <QuestionCard
                          question={currentPracticeQ}
                          questionNumber={practiceIndex + 1}
                          totalQuestions={practiceQuestions.length}
                          userAnswer={practiceAnswers[currentPracticeQ.id] || ''}
                          onChangeAnswer={(val) =>
                            setPracticeAnswers((prev) => ({ ...prev, [currentPracticeQ.id]: val }))
                          }
                        />
                      </motion.div>
                    )}

                    {/* Step Controls (Previous / Next / Submit) */}
                    {(() => {
                      const answeredCount = Object.values(practiceAnswers).filter((v) => String(v || '').trim() !== '').length;
                      const minRequired = Math.min(5, practiceQuestions.length);
                      const canSubmit = answeredCount >= minRequired;

                      return (
                        <div className="space-y-3 pt-2">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <button
                              disabled={practiceIndex === 0}
                              onClick={() => setPracticeIndex((prev) => Math.max(0, prev - 1))}
                              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-2 border border-slate-700"
                            >
                              <FaArrowLeft />
                              <span>Previous</span>
                            </button>

                            <div className="flex items-center gap-3">
                              {practiceIndex < practiceQuestions.length - 1 ? (
                                <button
                                  onClick={() => setPracticeIndex((prev) => Math.min(practiceQuestions.length - 1, prev + 1))}
                                  className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(0,195,255,0.3)]"
                                >
                                  <span>Next Question</span>
                                  <FaArrowRight />
                                </button>
                              ) : null}

                              <button
                                disabled={practiceSubmitting || !canSubmit}
                                onClick={handleSubmitPractice}
                                className={`px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 ${
                                  canSubmit
                                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 hover:brightness-110 shadow-[0_0_20px_rgba(16,185,129,0.35)]'
                                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                                }`}
                              >
                                {practiceSubmitting ? (
                                  <>
                                    <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                                    <span>Submitting...</span>
                                  </>
                                ) : (
                                  <>
                                    <span>Submit Practice ({answeredCount}/{minRequired} min)</span>
                                    <FaCheckCircle />
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          {!canSubmit && (
                            <p className="text-right text-[11px] text-slate-400">
                              Answer at least {minRequired} exercises ({answeredCount}/{minRequired} completed) to submit and update your roadmap mastery.
                            </p>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </motion.div>
            )}

            {/* ============================================================== */}
            {/* TAB 4: TOPIC MY ERRORS SECTION */}
            {/* ============================================================== */}
            {activeTab === 'errors' && (
              <motion.div
                key="errors"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <ErrorReviewPanel
                  title={`Recorded Errors · ${theory?.title || slug}`}
                  subtitle="Mistakes saved from Adaptive Practice for this grammar pillar."
                  errors={topicErrors}
                  loading={loadingErrors}
                  emptyTitle="No recorded errors for this topic yet"
                  emptyMessage="Complete an Adaptive Practice session to track areas for improvement here."
                  ctaLabel="Practice Missed Questions"
                  onPracticeErrors={() => {
                    setActiveTab('practice');
                    loadPracticeExercises(true);
                  }}
                  getPrompt={(log) => log.exercise_data?.stem || log.word_name || `Question #${log.id}`}
                  getLevel={(log) => log.exercise_data?.level}
                  getCategory={(log) => log.exercise_data?.question_type}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
