import React from 'react';
import { useListeningExam } from './ListeningExamContext';
import { listeningItemsFor, listeningItemId, listeningResultId } from './listeningItems';

export default function QuestionStepper() {
  const {
    partNumber,
    exercise,
    userAnswers,
    result,
    currentItemIndex,
    setCurrentItemIndex,
    loadingRemaining,
    waitingForNextRef,
    setWaitingForNext
  } = useListeningExam();

  const items = listeningItemsFor(exercise, partNumber);
  if (items.length === 0) return null;

  const totalExpected =
    exercise.expected_total && exercise.expected_total > items.length
      ? exercise.expected_total
      : items.length;
  const safeIdx = Math.min(currentItemIndex, items.length - 1);
  const currentItem = items[safeIdx];
  const currentKey = listeningItemId(currentItem, partNumber);
  const isCurrentAnswered = Boolean(currentKey && userAnswers[currentKey]?.toString().trim());

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3.5 rounded-2xl">
      <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">
        {partNumber === 3 ? 'Speaker' : 'Question'} {safeIdx + 1} of {totalExpected}
      </span>
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        {Array.from({ length: totalExpected }).map((_, idx) => {
          const item = items[idx];
          const keyId = item ? listeningItemId(item, partNumber) : `pending_${idx + 1}`;
          const resKey = listeningResultId(item, partNumber, keyId);
          const resItem = resKey ? result?.results.find((r) => r.item_id === resKey) : null;
          const isCurrent = idx === safeIdx;
          const hasAns = Boolean(item && userAnswers[keyId]?.toString().trim());
          const canJump =
            Boolean(result) ||
            idx <= safeIdx ||
            (isCurrentAnswered && idx === safeIdx + 1);

          let pillCls = 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white';
          if (resItem) {
            pillCls = resItem.is_correct
              ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
              : 'bg-rose-950/60 border-rose-500 text-rose-300';
          } else if (isCurrent) {
            pillCls = 'bg-[#00c3ff] text-slate-950 border-[#00c3ff] shadow-md';
          } else if (hasAns) {
            pillCls = 'bg-[#00c3ff]/20 border-[#00c3ff]/40 text-[#00c3ff]';
          }

          return (
            <button
              key={keyId}
              type="button"
              disabled={!canJump}
              onClick={() => {
                if (!canJump) return;
                if (idx < items.length) {
                  setCurrentItemIndex(idx);
                } else if (loadingRemaining) {
                  waitingForNextRef.current = true;
                  setWaitingForNext(true);
                }
              }}
              className={`w-7 h-7 rounded-lg text-xs font-extrabold transition-all border ${
                canJump ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
              } ${pillCls} ${isCurrent && resItem ? 'ring-2 ring-white' : ''}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
