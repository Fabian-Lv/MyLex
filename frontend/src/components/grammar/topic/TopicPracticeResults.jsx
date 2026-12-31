import { motion } from 'framer-motion';
import { FaCheckCircle, FaArrowLeft, FaArrowRight, FaRedo } from 'react-icons/fa';
import QuestionCard from '../QuestionCard';

export default function TopicPracticeResults({
  practiceResult,
  practiceQuestions,
  practiceAnswers,
  resultReviewIndex,
  setResultReviewIndex,
  onTryAnother,
  onMoreExercises,
  onReturnRoadmap
}) {
  return (
    <div className="space-y-6">
      <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-[#00c3ff]/40 shadow-xl text-center space-y-3">
        <h3 className="text-2xl font-extrabold text-white">Practice Session Completed</h3>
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
                  isCurrent ? 'ring-2 ring-white scale-105' : ''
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

      <div className="mt-8 p-5 rounded-2xl bg-slate-900/95 border border-[#00c3ff]/25 shadow-lg space-y-3">
        <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 text-center sm:text-left">
          What would you like to do next?
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            onClick={onTryAnother}
            className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider border border-slate-600 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <FaRedo className="text-[#00c3ff]" />
            <span>Try Another Sample Set</span>
          </button>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={onMoreExercises}
              className="px-5 py-3 rounded-xl bg-[#00c3ff]/15 hover:bg-[#00c3ff]/25 text-[#00c3ff] border border-[#00c3ff]/40 font-black text-xs uppercase tracking-wider transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>More Exercises</span>
              <FaArrowRight />
            </button>

            <button
              onClick={onReturnRoadmap}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Return to Roadmap</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
