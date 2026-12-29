import { FaCheckCircle, FaTimes, FaPuzzlePiece } from 'react-icons/fa';

export default function ReadingGappedTextPart({
  sentences,
  sentencesRef,
  userAnswers,
  result,
  onAnswerChange
}) {
  if (!sentences) return null;

  return (
    <div className="space-y-6">
      <div ref={sentencesRef} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#00c3ff] flex items-center gap-2">
          <FaPuzzlePiece />
          <span>Sentences A to G (One sentence is extra and not used):</span>
        </h3>
        <div className="grid grid-cols-1 gap-2 text-xs text-slate-300">
          {sentences.map((s) => (
            <div
              key={s.letter}
              className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-2.5"
            >
              <span className="font-extrabold text-[#00c3ff] px-2 py-0.5 rounded bg-slate-900 border border-slate-700">
                {s.letter}
              </span>
              <span className="leading-relaxed">{s.sentence}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          Assign a Sentence to Each Gap:
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((gapNum) => {
            const gStr = String(gapNum);
            const resItem = result?.results.find((r) => r.item_id === `Gap ${gStr}`);

            return (
              <div
                key={gapNum}
                className={`p-4 rounded-xl border space-y-2 transition-all ${
                  resItem
                    ? resItem.is_correct
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-rose-950/20 border-rose-500/40'
                    : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase tracking-wider text-white">
                    Gap [{gapNum}]
                  </span>
                  {resItem && (
                    <span className="text-xs font-bold">
                      {resItem.is_correct ? (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <FaCheckCircle className="text-xs" /> Correct
                        </span>
                      ) : (
                        <span className="text-rose-400 flex items-center gap-1">
                          <FaTimes className="text-xs" /> {resItem.correct_answer}
                        </span>
                      )}
                    </span>
                  )}
                </div>

                <select
                  disabled={!!result}
                  value={userAnswers[gStr] || ''}
                  onChange={(e) => onAnswerChange(gStr, e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-[#00c3ff]"
                >
                  <option value="">Select Sentence...</option>
                  {sentences.map((st) => (
                    <option key={st.letter} value={st.letter}>
                      Sentence {st.letter}: {st.sentence.slice(0, 35)}...
                    </option>
                  ))}
                </select>

                {resItem?.explanation && (
                  <p className="text-[11px] text-slate-400 italic pt-1">
                    {resItem.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
