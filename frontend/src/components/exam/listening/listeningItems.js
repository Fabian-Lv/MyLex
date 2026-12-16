export function listeningItemsFor(exercise, partNumber) {
  if (!exercise) return [];
  if (partNumber === 1) return exercise.extracts || [];
  if (partNumber === 2) return exercise.gaps || [];
  if (partNumber === 3) return exercise.speakers || [];
  return exercise.questions || [];
}

export function listeningItemId(item, partNumber) {
  if (!item) return null;
  return partNumber === 3 ? String(item.speaker_id) : String(item.number);
}

export function listeningResultId(item, partNumber, itemId) {
  if (!item) return null;
  return partNumber === 3 ? `Speaker ${item.speaker_id}` : itemId;
}

export function resultCardClass(resItem) {
  if (!resItem) return 'bg-slate-900/80 border-slate-800';
  return resItem.is_correct
    ? 'bg-emerald-950/20 border-emerald-500/40'
    : 'bg-rose-950/20 border-rose-500/40';
}

export function choiceButtonClass(letter, isSelected, resItem) {
  if (resItem) {
    if (resItem.correct_answer === letter) {
      return 'border-emerald-500 bg-emerald-950/40 text-emerald-200 font-bold';
    }
    if (isSelected && !resItem.is_correct) {
      return 'border-rose-500 bg-rose-950/40 text-rose-200';
    }
  }
  if (isSelected) {
    return 'border-[#00c3ff] bg-[#00c3ff]/20 text-white font-bold shadow-md';
  }
  return 'border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-600';
}
