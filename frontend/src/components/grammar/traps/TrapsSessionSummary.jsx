import { motion } from 'framer-motion';
import { FaCheckCircle, FaTimes, FaRedo } from 'react-icons/fa';

export default function TrapsSessionSummary({
  sessionResults,
  lastSessionMode,
  onBackToMenu,
  onPracticeAgain
}) {
  const correctCount = sessionResults.filter((r) => r.isCorrect).length;
  const accuracy = sessionResults.length > 0 ? Math.round((correctCount / sessionResults.length) * 100) : 0;
  const errorsCount = sessionResults.filter((r) => !r.isCorrect).length;

  return (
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Correct</span>
          <p className="text-3xl font-black text-emerald-400 mt-1">
            {correctCount} / {sessionResults.length}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Accuracy</span>
          <p className="text-3xl font-black text-[#00c3ff] mt-1">{accuracy}%</p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Errors Logged in DB</span>
          <p className="text-3xl font-black text-rose-400 mt-1">{errorsCount}</p>
        </div>
      </div>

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
                  <span className="text-xs font-bold text-white font-mono">{item.trap.trap_prompt}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">({item.trap.level})</span>
                </div>
                <p className="text-xs text-slate-300">
                  <span className="font-bold">Your answer:</span> &quot;{item.userAnswer}&quot; ·{' '}
                  <span className="font-bold text-emerald-400">Correct:</span> &quot;{item.trap.correct_answer}&quot;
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

      <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-slate-800">
        <button
          onClick={onBackToMenu}
          className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
        >
          Back to Traps Menu
        </button>
        <button
          onClick={() => onPracticeAgain(lastSessionMode)}
          className="px-6 py-3 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(0,195,255,0.3)]"
        >
          <FaRedo />
          <span>Practice Again</span>
        </button>
      </div>
    </motion.div>
  );
}
