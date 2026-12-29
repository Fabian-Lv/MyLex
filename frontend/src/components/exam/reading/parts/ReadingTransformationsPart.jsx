import { FaCheckCircle, FaTimes } from 'react-icons/fa';

export default function ReadingTransformationsPart({
  pairs,
  userAnswers,
  result,
  onAnswerChange
}) {
  if (!pairs) return null;

  return (
    <div className="space-y-6">
      {pairs.map((p, idx) => {
        const pId = String(p.index || idx + 1);
        const resItem = result?.results.find((r) => r.item_id === pId);

        return (
          <div
            key={pId}
            className={`p-5 rounded-2xl border space-y-3 ${
              resItem
                ? resItem.is_correct
                  ? 'bg-emerald-950/20 border-emerald-500/40'
                  : 'bg-rose-950/20 border-rose-500/40'
                : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Transformation {pId}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#00c3ff]/10 text-[#00c3ff] font-black text-xs tracking-widest border border-[#00c3ff]/30">
                {p.keyword}
              </span>
            </div>

            <div className="text-sm md:text-base text-slate-300 font-medium">
              &quot;{p.original}&quot;
            </div>

            <div className="text-sm md:text-base text-white font-semibold pt-1">
              {p.prompt}
            </div>

            <input
              type="text"
              disabled={!!result}
              placeholder="Complete with 2 to 5 words..."
              value={userAnswers[pId] || ''}
              onChange={(e) => onAnswerChange(pId, e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00c3ff]"
            />

            {resItem && (
              <div className="pt-2 border-t border-slate-800 text-xs">
                {resItem.is_correct ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <FaCheckCircle /> Correct transformation!
                  </span>
                ) : (
                  <div className="space-y-1">
                    <span className="text-rose-400 font-bold flex items-center gap-1">
                      <FaTimes /> Expected:{' '}
                      <span className="underline text-white font-extrabold ml-1">{resItem.correct_answer}</span>
                    </span>
                    {resItem.explanation && (
                      <p className="text-slate-400 italic">{resItem.explanation}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
