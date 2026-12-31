import { FaCheckCircle } from 'react-icons/fa';
import aiSvg from '../../../assets/icons/AI.svg';

export default function WritingEditorBox({
  text,
  onChangeText,
  wordCount,
  isWordCountValid,
  evaluating,
  onEvaluate
}) {
  const wordCountStyle = isWordCountValid
    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40'
    : wordCount > 190
    ? 'bg-rose-950/40 text-rose-300 border-rose-500/40'
    : 'bg-slate-800 text-slate-300 border-slate-700';

  return (
    <div className="p-6 rounded-2xl bg-[#0f172a]/80 border border-slate-700/60 shadow-xl space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-300 uppercase tracking-wider">
          Your Response
        </span>
        <span className={`px-3 py-1 rounded-full font-bold border ${wordCountStyle}`}>
          {wordCount} / 190 words {isWordCountValid && ' - Target reached'}
        </span>
      </div>

      <textarea
        rows={12}
        value={text}
        onChange={(e) => onChangeText(e.target.value)}
        placeholder="Draft your essay/article here (aim between 140 and 190 words)..."
        className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-[#00c3ff] leading-relaxed resize-y text-sm md:text-base"
      />

      <div className="flex items-center justify-end pt-3">
        <button
          disabled={evaluating || wordCount < 50}
          onClick={onEvaluate}
          className="relative overflow-visible pl-16 pr-7 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        >
          <img
            src={aiSvg}
            alt="AI Examiner"
            className="absolute -left-1 -top-4 w-16 h-16 object-contain drop-shadow-[0_4px_12px_rgba(0,195,255,0.45)] pointer-events-none select-none"
          />
          {evaluating ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Grading...</span>
            </>
          ) : (
            <>
              <span>Evaluate</span>
              <FaCheckCircle />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
