import { FaCheckCircle, FaTimes } from 'react-icons/fa';

export default function ReadingGapsPart({
  gaps,
  questionsRef,
  userAnswers,
  result,
  onAnswerChange
}) {
  if (!gaps || gaps.length === 0) return null;

  return (
    <div ref={questionsRef} className="space-y-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff]">
        Your Answers for Gaps 1 to {gaps.length}:
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {gaps.map((g) => {
          const numStr = String(g.number);
          const resItem = result?.results.find((r) => r.item_id === numStr);

          return (
            <div
              key={g.number}
              className={`p-4 rounded-xl border transition-all ${
                resItem
                  ? resItem.is_correct
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-rose-950/20 border-rose-500/40'
                  : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-white">Gap ({g.number})</span>
                {g.root && (
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-[#00c3ff] font-extrabold text-xs tracking-wider border border-slate-700">
                    {g.root}
                  </span>
                )}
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

              {g.options ? (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {g.options.map((opt, oIdx) => {
                    const letter = opt.charAt(0);
                    const isSelected = userAnswers[numStr] === letter;
                    return (
                      <button
                        key={oIdx}
                        disabled={!!result}
                        onClick={() => onAnswerChange(numStr, letter)}
                        className={`p-2 rounded-lg text-xs font-medium border text-left transition-all ${
                          isSelected
                            ? 'border-[#00c3ff] bg-[#00c3ff]/20 text-white font-bold'
                            : 'border-slate-800 bg-slate-800/50 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <input
                  type="text"
                  disabled={!!result}
                  placeholder="Type 1 word..."
                  value={userAnswers[numStr] || ''}
                  onChange={(e) => onAnswerChange(numStr, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00c3ff]"
                />
              )}

              {resItem?.explanation && (
                <p className="text-xs text-slate-400 mt-2 italic">
                  {resItem.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
