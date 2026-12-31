import { FaCheckCircle, FaTimes } from 'react-icons/fa';
import { useListeningExam } from '../ListeningExamContext';
import { resultCardClass, choiceButtonClass } from '../listeningItems';

export default function ListeningPart4() {
  const {
    partNumber,
    exercise,
    currentItemIndex,
    userAnswers,
    result,
    handleAnswerChange
  } = useListeningExam();

  if (partNumber !== 4 || !exercise.questions) return null;

  const q = exercise.questions[Math.min(currentItemIndex, exercise.questions.length - 1)];
  if (!q) return null;

  const numStr = String(q.number);
  const resItem = result?.results.find((r) => r.item_id === numStr);

  return (
    <div className="space-y-6">
      <div
        key={q.number}
        className={`p-6 rounded-2xl border space-y-3 transition-all ${resultCardClass(resItem)}`}
      >
        <div className="flex items-center justify-between">
          <span className="font-extrabold text-xs uppercase tracking-wider text-slate-400">
            Question {q.number} of 7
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

        <div className="text-base text-white font-medium">{q.question}</div>

        <div className="grid grid-cols-1 gap-2 pt-1">
          {q.options?.map((opt, oIdx) => {
            const letter = opt.charAt(0);
            const isSelected = userAnswers[numStr] === letter;
            return (
              <button
                key={oIdx}
                disabled={!!result}
                onClick={() => handleAnswerChange(numStr, letter)}
                className={`p-3 rounded-xl border text-left text-sm transition-all flex items-center justify-between ${choiceButtonClass(letter, isSelected, resItem)}`}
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
    </div>
  );
}
