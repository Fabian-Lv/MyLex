import React from 'react';

/**
 * Highlights corrected segments inside `correctedText` using a list of error/correction items.
 * Returns React nodes with `<mark>` spans for every matched correction so mistakes stand out in context.
 */
export function renderHighlightedCorrection(
  correctedText,
  items = [],
  {
    getReplacement = (item) => item?.correction || item?.suggested_correction || '',
    getOriginal = (item) => item?.original || item?.user_input || '',
    getExplanation = (item) => item?.explanation || '',
  } = {}
) {
  if (!correctedText || typeof correctedText !== 'string') return correctedText;
  if (!Array.isArray(items) || items.length === 0) return correctedText;

  const lowerText = correctedText.toLowerCase();
  const ranges = [];

  for (const item of items) {
    const replacement = (getReplacement(item) || '').trim();
    if (!replacement || replacement.length < 2) continue;

    const lowerRep = replacement.toLowerCase();
    let searchFrom = 0;

    while (searchFrom < lowerText.length) {
      const idx = lowerText.indexOf(lowerRep, searchFrom);
      if (idx === -1) break;

      const end = idx + replacement.length;
      const overlaps = ranges.some((r) => !(end <= r.start || idx >= r.end));
      if (!overlaps) {
        ranges.push({
          start: idx,
          end,
          original: getOriginal(item),
          explanation: getExplanation(item),
        });
        break;
      }
      searchFrom = idx + 1;
    }
  }

  if (ranges.length === 0) return correctedText;

  ranges.sort((a, b) => a.start - b.start);

  const nodes = [];
  let cursor = 0;

  ranges.forEach((r, idx) => {
    if (r.start > cursor) {
      nodes.push(
        <React.Fragment key={`txt-${idx}`}>{correctedText.slice(cursor, r.start)}</React.Fragment>
      );
    }
    const tooltip = [
      r.original ? `Original: "${r.original}"` : null,
      r.explanation || null,
    ]
      .filter(Boolean)
      .join(' — ');

    nodes.push(
      <mark
        key={`mark-${idx}`}
        title={tooltip || undefined}
        className="px-1.5 py-0.5 mx-0.5 rounded-md bg-emerald-500/25 text-emerald-200 border border-emerald-400/50 font-semibold"
      >
        {correctedText.slice(r.start, r.end)}
      </mark>
    );
    cursor = r.end;
  });

  if (cursor < correctedText.length) {
    nodes.push(
      <React.Fragment key="txt-end">{correctedText.slice(cursor)}</React.Fragment>
    );
  }

  return nodes;
}
