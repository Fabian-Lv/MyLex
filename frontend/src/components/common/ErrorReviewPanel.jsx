import React, { useMemo, useState } from 'react';
import {
  FaCheckCircle,
  FaRedo,
  FaTimesCircle,
  FaClock,
  FaFilter
} from 'react-icons/fa';

/**
 * Shared dark-glassmorphic Error Review Panel for question-bank exercises.
 * Accepts normalized or raw ErrorLog items and renders side-by-side comparison cards.
 */
export default function ErrorReviewPanel({
  title = 'Recorded Mistakes',
  subtitle = 'Review mistakes made in previous exercises.',
  errors = [],
  loading = false,
  emptyTitle = 'No recorded errors yet',
  emptyMessage = 'Complete an exercise session and any mistakes will appear here for focused review.',
  ctaLabel = null,
  onPracticeErrors = null,
  starting = false,
  hideAnswers = false,
  getPrompt = (log) => log.word_name || `Exercise #${log.id}`,
  getLevel = (log) => log.exercise_data?.level || null,
  getCategory = (log) => log.exercise_data?.category || log.error_category || null,
  getItemLabel = () => null
}) {
  const [selectedCat, setSelectedCat] = useState('all');

  const categories = useMemo(() => {
    const set = new Set();
    errors.forEach((e) => {
      const cat = getCategory(e);
      if (cat) set.add(cat);
    });
    return Array.from(set);
  }, [errors, getCategory]);

  const filteredErrors = useMemo(() => {
    if (selectedCat === 'all') return errors;
    return errors.filter((e) => getCategory(e) === selectedCat);
  }, [errors, selectedCat, getCategory]);

  const latestDate = errors.length > 0 && errors[0].created_at
    ? new Date(errors[0].created_at).toLocaleDateString()
    : '—';

  return (
    <div className="rounded-[28px] bg-[#0e0c1d]/85 border border-white/10 shadow-2xl overflow-hidden">
      {/* Header Bar */}
      <div className="p-6 md:p-8 bg-gradient-to-r from-[#071320] via-[#0e0c1d] to-[#071320] border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-xl md:text-2xl font-black text-white">{title}</h2>
          <p className="text-xs text-slate-400 max-w-2xl">{subtitle}</p>
        </div>

        {errors.length > 0 && ctaLabel && onPracticeErrors && (
          <button
            disabled={starting}
            onClick={onPracticeErrors}
            className="px-5 py-3 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-[#071320] font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all flex items-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <FaRedo />
            <span>{starting ? 'Loading...' : ctaLabel}</span>
          </button>
        )}
      </div>

      {/* Body */}
      <div className="p-6 md:p-8 space-y-6">
        {loading ? (
          <div className="py-14 text-center text-slate-400 space-y-3">
            <div className="w-8 h-8 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-semibold uppercase tracking-widest">Loading recorded mistakes...</p>
          </div>
        ) : errors.length === 0 ? (
          <div className="p-12 text-center bg-[#071320]/70 rounded-2xl border border-white/5 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <FaCheckCircle size={22} />
            </div>
            <h3 className="text-base font-bold text-white">{emptyTitle}</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">{emptyMessage}</p>
          </div>
        ) : (
          <>
            {/* Compact Audit Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-[#071320]/80 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Logged Errors</span>
                  <p className="text-2xl font-black text-rose-400 mt-0.5">{errors.length}</p>
                </div>
                <FaTimesCircle className="text-rose-500/40 text-2xl" />
              </div>

              <div className="p-4 rounded-2xl bg-[#071320]/80 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Categories</span>
                  <p className="text-2xl font-black text-[#00c3ff] mt-0.5">{categories.length || 1}</p>
                </div>
                <FaFilter className="text-[#00c3ff]/40 text-xl" />
              </div>

              <div className="p-4 rounded-2xl bg-[#071320]/80 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Most Recent</span>
                  <p className="text-lg font-black text-white mt-1">{latestDate}</p>
                </div>
                <FaClock className="text-slate-500/50 text-xl" />
              </div>
            </div>

            {/* Category Filter Chips (when multiple categories exist) */}
            {categories.length > 1 && (
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setSelectedCat('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    selectedCat === 'all'
                      ? 'bg-[#00c3ff] text-slate-950 border-[#00c3ff]'
                      : 'bg-[#071320] text-slate-400 border-white/10 hover:text-white'
                  }`}
                >
                  All ({errors.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCat(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border capitalize ${
                      selectedCat === cat
                        ? 'bg-[#00c3ff] text-slate-950 border-[#00c3ff]'
                        : 'bg-[#071320] text-slate-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {cat.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            )}

            {/* Error Cards List */}
            <div className="space-y-4 max-h-[540px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredErrors.map((log) => {
                const promptText = getPrompt(log);
                const level = getLevel(log);
                const category = getCategory(log);
                const itemLabel = getItemLabel(log);

                return (
                  <div
                    key={log.id}
                    className="p-5 rounded-2xl bg-[#071320]/85 border border-white/10 hover:border-rose-500/35 transition-all space-y-4"
                  >
                    {/* Card Top Metadata */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {level && (
                          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#00c3ff]/15 text-[#00c3ff] border border-[#00c3ff]/30">
                            {level}
                          </span>
                        )}
                        {category && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10">
                            {category.replace(/_/g, ' ')}
                          </span>
                        )}
                        {itemLabel && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                            {itemLabel}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {log.created_at ? new Date(log.created_at).toLocaleDateString() : ''}
                      </span>
                    </div>

                    {/* Question / Prompt */}
                    <p className="text-sm md:text-base font-bold text-white leading-relaxed">
                      {promptText}
                    </p>

                    {/* Side-by-side Answer Comparison */}
                    {!hideAnswers && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-rose-950/25 border border-rose-500/30 space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-widest text-rose-400 flex items-center gap-1.5">
                            <FaTimesCircle /> Your Answer
                          </span>
                          <p className="text-sm font-semibold text-rose-200 break-words">
                            {log.user_input || '—'}
                          </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-emerald-950/25 border border-emerald-500/30 space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                            <FaCheckCircle /> Correct Answer
                          </span>
                          <p className="text-sm font-semibold text-emerald-200 break-words">
                            {log.correct_answer || '—'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
