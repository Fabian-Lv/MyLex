import React from 'react';
import { useListeningExam } from './ListeningExamContext';
import { listeningItemsFor, listeningItemId } from './listeningItems';

export default function QuestionNav() {
  const {
    partNumber,
    exercise,
    userAnswers,
    result,
    currentItemIndex,
    setCurrentItemIndex,
    loadingRemaining,
    waitingForNext,
    waitingForNextRef,
    setWaitingForNext
  } = useListeningExam();

  const items = listeningItemsFor(exercise, partNumber);
  const totalExpected =
    exercise.expected_total && exercise.expected_total > items.length
      ? exercise.expected_total
      : items.length;
  if (totalExpected <= 1) return null;

  const safeIdx = Math.min(currentItemIndex, items.length - 1);
  const currentItem = items[safeIdx];
  const currentKey = listeningItemId(currentItem, partNumber);
  const isCurrentAnswered = Boolean(currentKey && userAnswers[currentKey]?.toString().trim());
  const isNextDisabled =
    safeIdx >= totalExpected - 1 ||
    (!result && !isCurrentAnswered) ||
    waitingForNext;

  const handleNext = () => {
    if (!result && !isCurrentAnswered) return;
    if (safeIdx + 1 < items.length) {
      setCurrentItemIndex((prev) => Math.min(items.length - 1, prev + 1));
    } else if (loadingRemaining) {
      waitingForNextRef.current = true;
      setWaitingForNext(true);
    }
  };

  return (
    <div className="space-y-3 pt-2">
      {waitingForNext && (
        <div className="flex items-center justify-center gap-3 p-3 rounded-xl bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] text-xs font-bold">
          <span className="w-4 h-4 rounded-full border-2 border-[#00c3ff] border-t-transparent animate-spin" />
          <span>Preparing remaining exercises and voices...</span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={safeIdx === 0 || waitingForNext}
          onClick={() => setCurrentItemIndex((prev) => Math.max(0, prev - 1))}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer border border-slate-700"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={isNextDisabled}
          onClick={handleNext}
          className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center gap-2"
        >
          {waitingForNext ? (
            <>
              <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
              <span>Loading...</span>
            </>
          ) : (
            'Next'
          )}
        </button>
      </div>
    </div>
  );
}
