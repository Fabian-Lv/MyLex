import { motion } from 'framer-motion';
import { renderHighlightedCorrection } from '../../../utils/highlightCorrections';

export default function WritingEvaluationResult({
  evaluation,
  part,
  formatType,
  onSelectPart,
  onLoadPrompt
}) {
  if (!evaluation) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 md:p-8 rounded-3xl bg-slate-900/90 border border-[#00c3ff]/40 shadow-2xl space-y-6"
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h3 className="text-2xl font-extrabold text-white">Examiner Assessment</h3>
          <p className="text-xs text-slate-400 mt-1">{evaluation.feedback_summary}</p>
        </div>
        <div className="text-center sm:text-right">
          <div className="text-xs uppercase font-extrabold tracking-wider text-slate-400">Total Score</div>
          <div className="text-3xl font-black text-[#00c3ff]">{evaluation.total_score} / 20</div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Object.entries(evaluation.scores || {}).map(([crit, val]) => (
          <div key={crit} className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 text-center">
            <div className="text-xs text-slate-400 font-bold capitalize">
              {crit.replace(/([A-Z])/g, ' $1')}
            </div>
            <div className="text-xl font-extrabold text-white mt-1">{val} / 5</div>
          </div>
        ))}
      </div>

      {evaluation.corrected_text && (
        <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            Corrected Text (Only Strictly Incorrect Parts Fixed)
          </h4>
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
            {renderHighlightedCorrection(evaluation.corrected_text, evaluation.corrections)}
          </p>
        </div>
      )}

      {(evaluation.target_words_used?.length > 0 || evaluation.missed_target_words?.length > 0) && (
        <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#00c3ff]">
              Recommended Vocabulary (Using them boosts mastery · No Score Penalty)
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {evaluation.target_words_used?.map((w, idx) => (
              <span key={`used-${idx}`} className="px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                ✓ {w}
              </span>
            ))}
            {evaluation.missed_target_words?.map((w, idx) => (
              <span key={`missed-${idx}`} className="px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs font-bold">
                ✗ {w} (not used)
              </span>
            ))}
          </div>
        </div>
      )}

      {evaluation.corrections?.length > 0 && (
        <div className="space-y-3 pt-2">
          <h4 className="text-sm font-bold uppercase tracking-wider text-rose-400">
            Identified Errors &amp; Better Alternatives:
          </h4>
          <div className="space-y-2">
            {evaluation.corrections.map((c, cIdx) => (
              <div key={cIdx} className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/30 text-xs space-y-1">
                <div className="text-rose-300">
                  <span className="font-bold text-rose-400">Original:</span> &quot;{c.original}&quot;
                </div>
                <div className="text-emerald-300">
                  <span className="font-bold text-emerald-400">Correction:</span> &quot;{c.correction}&quot;
                </div>
                {c.explanation && (
                  <p className="text-slate-400 italic pt-1 border-t border-slate-800/60">
                    {c.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs md:text-sm text-slate-300">
          {part === 1
            ? 'Great job completing Part 1! Continue to Part 2 or try another Part 1 essay.'
            : 'Great job completing Part 2! Practice another Writing prompt or return to Part 1.'}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {part === 1 ? (
            <>
              <button
                onClick={() => onSelectPart(2)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
              >
                Continue to Part 2 →
              </button>
              <button
                onClick={() => onLoadPrompt(1, 'essay')}
                className="px-5 py-2.5 rounded-xl bg-slate-800 border border-[#00c3ff]/40 text-[#00c3ff] hover:bg-[#00c3ff]/10 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Do Another Writing
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onLoadPrompt(2, formatType)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
              >
                Do Another Writing
              </button>
              <button
                onClick={() => onSelectPart(1)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 border border-[#00c3ff]/40 text-[#00c3ff] hover:bg-[#00c3ff]/10 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Go to Part 1 (Essay)
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
