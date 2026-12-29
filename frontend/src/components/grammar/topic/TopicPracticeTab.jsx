import { motion } from 'framer-motion';
import {
  FaBullseye,
  FaRedo,
  FaPlay,
  FaArrowRight,
  FaArrowLeft,
  FaExclamationTriangle,
  FaCheckCircle
} from 'react-icons/fa';
import QuestionCard from '../QuestionCard';
import TopicPracticeResults from './TopicPracticeResults';

export default function TopicPracticeTab({
  theoryTitle,
  practiceStarted,
  practiceResult,
  practiceQuestions,
  practiceAnswers,
  setPracticeAnswers,
  practiceIndex,
  setPracticeIndex,
  practiceSubmitting,
  resultReviewIndex,
  setResultReviewIndex,
  currentPracticeQ,
  onLoadPractice,
  onSubmitPractice,
  onOpenMoreExercises,
  onOpenErrors,
  onReturnRoadmap
}) {
  const answeredCount = Object.values(practiceAnswers).filter((v) => String(v || '').trim() !== '').length;
  const minRequired = Math.min(5, practiceQuestions.length);
  const canSubmit = answeredCount >= minRequired;

  return (
    <motion.div
      key="practice"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-6"
    >
      <div className="p-4 rounded-2xl bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-slate-200 text-xs flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <FaBullseye className="text-[#00c3ff] text-sm shrink-0" />
          <span>
            <strong className="text-white">Adaptive Practice Mode:</strong> Questions selected based on your error history (40/30/30 algorithm). Mistakes are saved to improve your learning profile.
          </span>
        </div>
        <button
          onClick={onLoadPractice}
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
            {theoryTitle || 'Grammar'} · Sample Practice
          </h2>
          <p className="text-xs md:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
            Try a quick sample from the question bank (40% new items, 30% due for review, 30% past mistakes), or open the full Grammar Practice menu with interactive matching, ordering, and AI exercises.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={onLoadPractice}
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <FaPlay />
              <span>Start Sample Practice</span>
            </button>
            <button
              onClick={onOpenMoreExercises}
              className="px-6 py-3.5 rounded-xl bg-[#00c3ff]/15 hover:bg-[#00c3ff]/25 text-[#00c3ff] font-black text-xs uppercase tracking-wider border border-[#00c3ff]/40 transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <span>More Exercises</span>
              <FaArrowRight />
            </button>
            <button
              onClick={onOpenErrors}
              className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <FaExclamationTriangle className="text-rose-400" />
              <span>View Topic Errors</span>
            </button>
          </div>
        </div>
      ) : practiceResult ? (
        <TopicPracticeResults
          practiceResult={practiceResult}
          practiceQuestions={practiceQuestions}
          practiceAnswers={practiceAnswers}
          resultReviewIndex={resultReviewIndex}
          setResultReviewIndex={setResultReviewIndex}
          onTryAnother={onLoadPractice}
          onMoreExercises={onOpenMoreExercises}
          onReturnRoadmap={onReturnRoadmap}
        />
      ) : practiceQuestions.length === 0 ? (
        <div className="p-12 text-center text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
          No practice exercises currently loaded.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl">
            <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">
              Question {practiceIndex + 1} of {practiceQuestions.length}
            </span>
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
                {practiceIndex < practiceQuestions.length - 1 && (
                  <button
                    onClick={() => setPracticeIndex((prev) => Math.min(practiceQuestions.length - 1, prev + 1))}
                    className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(0,195,255,0.3)]"
                  >
                    <span>Next Question</span>
                    <FaArrowRight />
                  </button>
                )}

                <button
                  disabled={practiceSubmitting || !canSubmit}
                  onClick={onSubmitPractice}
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
        </div>
      )}
    </motion.div>
  );
}
