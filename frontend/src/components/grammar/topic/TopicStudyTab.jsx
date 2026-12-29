import { motion } from 'framer-motion';
import { FaInfoCircle, FaRedo, FaPlay, FaArrowLeft, FaArrowRight, FaCheckCircle } from 'react-icons/fa';
import QuestionCard from '../QuestionCard';

export default function TopicStudyTab({
  theoryTitle,
  studyStarted,
  studyQuestions,
  studyAnswers,
  setStudyAnswers,
  studyIndex,
  setStudyIndex,
  currentStudyQ,
  onLoadStudy,
  onProceedToPractice
}) {
  return (
    <motion.div
      key="study"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-6"
    >
      <div className="p-4 rounded-2xl bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-slate-200 text-xs flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <FaInfoCircle className="text-[#00c3ff] text-sm shrink-0" />
          <span>
            <strong className="text-white">Study Mode:</strong> Practice applying the theory freely. Errors in this mode are not saved to your error record.
          </span>
        </div>
        <button
          onClick={onLoadStudy}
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
            {theoryTitle || 'Grammar'} · Guided Exercises
          </h2>
          <p className="text-xs md:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
            Exercises are selected on demand from the topic question bank so you can practice one question at a time without penalty.
          </p>
          <button
            onClick={onLoadStudy}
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl">
            <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">
              Exercise {studyIndex + 1} of {studyQuestions.length}
            </span>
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
                onClick={onProceedToPractice}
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
  );
}
