import { FaCheckCircle, FaTimes } from 'react-icons/fa';
import { useListeningExam } from '../ListeningExamContext';
import { resultCardClass } from '../listeningItems';

export default function ListeningPart2() {
  const {
    partNumber,
    exercise,
    currentItemIndex,
    userAnswers,
    result,
    handleAnswerChange
  } = useListeningExam();

  if (partNumber !== 2 || !exercise.gaps) return null;

  const g = exercise.gaps[Math.min(currentItemIndex, exercise.gaps.length - 1)];
  if (!g) return null;

  const numStr = String(g.number);
  const resItem = result?.results.find((r) => r.item_id === numStr);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff]">
        Sentences 1 to 10 (Write 1 to 3 words extracted literally from the audio):
      </h3>

      <div className="space-y-4">
        <div
          key={g.number}
          className={`p-4 rounded-xl border space-y-2 transition-all ${resultCardClass(resItem)}`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-400">
              Sentence {g.number}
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

          <div className="text-sm md:text-base text-white">{g.prompt}</div>

          <input
            type="text"
            disabled={!!result}
            placeholder="Type 1 to 3 words..."
            value={userAnswers[numStr] || ''}
            onChange={(e) => handleAnswerChange(numStr, e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00c3ff]"
          />

          {resItem?.explanation && (
            <p className="text-xs text-slate-400 italic pt-1">{resItem.explanation}</p>
          )}
        </div>
      </div>
    </div>
  );
}
