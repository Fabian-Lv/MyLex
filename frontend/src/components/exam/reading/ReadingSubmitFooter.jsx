import { FaCheckCircle } from 'react-icons/fa';

export default function ReadingSubmitFooter({
  result,
  submitting,
  hasAnswers,
  onSubmit,
  onNext
}) {
  return (
    <div className="pt-4 flex flex-col md:flex-row items-center justify-between gap-4">
      {result && (
        <div className="p-4 rounded-xl bg-slate-900 border border-[#00c3ff]/40 text-sm font-bold text-slate-200">
          Total Score:{' '}
          <span className="text-lg font-extrabold text-[#00c3ff]">
            {result.score} / {result.total}
          </span>{' '}
          ({result.percentage}%) · Mistakes saved to your review bank.
        </div>
      )}

      <div className="flex items-center gap-3 ml-auto">
        {result ? (
          <button
            onClick={onNext}
            className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-all text-xs"
          >
            Next Exercise
          </button>
        ) : (
          <button
            disabled={submitting || !hasAnswers}
            onClick={onSubmit}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-extrabold hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 text-xs"
          >
            {submitting ? 'Scoring...' : 'Submit Answers'}
            <FaCheckCircle />
          </button>
        )}
      </div>
    </div>
  );
}
