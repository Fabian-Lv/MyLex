import { FaCheckCircle, FaTimes } from 'react-icons/fa';

export default function ReadingComprehensionPart({
  questions,
  questionsRef,
  userAnswers,
  result,
  onAnswerChange
}) {
  if (!questions) return null;

  return (
    <div className="space-y-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff]">
        Questions 1 to {questions.length}:
      </h3>

      <div ref={questionsRef} className="space-y-6">
        {questions.map((q) => {
          const qId = String(q.number);
          const resItem = result?.results.find((r) => r.item_id === qId);

          return (
            <div
              key={q.number}
              className={`p-6 rounded-2xl border space-y-3 transition-all ${
                resItem
                  ? resItem.is_correct
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-rose-950/20 border-rose-500/40'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs uppercase tracking-wider text-slate-400">
                  Question {q.number}
                </span>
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

              <div className="text-base text-white font-semibold">{q.question}</div>

              <div className="grid grid-cols-1 gap-2 pt-2">
                {q.options?.map((opt, oIdx) => {
                  const letter = opt.charAt(0);
                  const isSelected = userAnswers[qId] === letter;
                  let btnStyle = 'border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-600';

                  if (isSelected) {
                    btnStyle = 'border-[#00c3ff] bg-[#00c3ff]/20 text-white font-bold shadow-md';
                  }

                  if (resItem) {
                    if (resItem.correct_answer === letter) {
                      btnStyle = 'border-emerald-500 bg-emerald-950/40 text-emerald-200 font-bold';
                    } else if (isSelected && !resItem.is_correct) {
                      btnStyle = 'border-rose-500 bg-rose-950/40 text-rose-200';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      disabled={!!result}
                      onClick={() => onAnswerChange(qId, letter)}
                      className={`p-3 rounded-xl border text-left text-sm transition-all flex items-center justify-between ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {isSelected && <span className="w-2 h-2 rounded-full bg-[#00c3ff]" />}
                    </button>
                  );
                })}
              </div>

              {resItem?.explanation && (
                <p className="text-xs text-slate-400 mt-2 italic border-t border-slate-800 pt-2">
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
