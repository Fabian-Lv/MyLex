import { FaExclamationTriangle } from 'react-icons/fa';

const AREA_TABS = [
  { id: 'all', label: 'All' },
  { id: 'grammar', label: 'Grammar' },
  { id: 'cambridge', label: 'Cambridge FCE' }
];

const BADGE_STYLES = {
  new: 'bg-[#00c3ff]/15 text-[#00c3ff] border-[#00c3ff]/30',
  repeated: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  improving: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  overcome: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
};

export default function ErrorAnalyticsTracker({
  errorAnalytics,
  loadingErrorAnalytics,
  filteredErrorItems,
  errorAreaFilter,
  setErrorAreaFilter,
  errorStatusFilter,
  setErrorStatusFilter
}) {
  const summaryCards = [
    { id: 'new', label: 'New', count: errorAnalytics?.summary?.new || 0, cls: 'border-[#00c3ff]/30 text-[#00c3ff]' },
    { id: 'repeated', label: 'Repeated', count: errorAnalytics?.summary?.repeated || 0, cls: 'border-rose-500/30 text-rose-400' },
    { id: 'improving', label: 'Improving', count: errorAnalytics?.summary?.improving || 0, cls: 'border-amber-500/30 text-amber-300' },
    { id: 'overcome', label: 'Overcome', count: errorAnalytics?.summary?.overcome || 0, cls: 'border-emerald-500/30 text-emerald-400' }
  ];

  return (
    <section className="mt-10 bg-[#0e0c1d]/60 backdrop-blur-xl border border-[#00c3ff]/20 rounded-[30px] p-6 shadow-xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2 text-white">
            <FaExclamationTriangle className="text-[#00c3ff]" /> Grammar &amp; Cambridge Errors Tracker
          </h2>
          <p className="text-xs text-[#a0a0a0] mt-1">
            Track new, repeated, improving, and overcome mistakes across all Grammar and Cambridge FCE exercises.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {AREA_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setErrorAreaFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                errorAreaFilter === tab.id
                  ? 'bg-[#00c3ff] text-[#071320] shadow-[0_0_12px_rgba(0,195,255,0.4)]'
                  : 'bg-[#071320] text-[#a0a0a0] border border-[#00c3ff]/20 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {summaryCards.map((card) => (
          <button
            key={card.id}
            onClick={() => setErrorStatusFilter((prev) => (prev === card.id ? 'all' : card.id))}
            className={`p-4 rounded-2xl bg-[#071320]/80 border text-left transition-all cursor-pointer ${card.cls} ${
              errorStatusFilter === card.id ? 'ring-2 ring-[#00c3ff]' : 'hover:bg-[#071320]'
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-widest opacity-80">{card.label}</div>
            <div className="text-2xl font-black text-white mt-1">{card.count}</div>
          </button>
        ))}
      </div>

      {loadingErrorAnalytics ? (
        <div className="py-10 text-center text-[#a0a0a0] text-sm">Loading error analytics...</div>
      ) : filteredErrorItems.length === 0 ? (
        <div className="py-10 text-center text-[#a0a0a0] text-sm bg-[#071320]/50 rounded-2xl border border-white/5">
          No mistakes recorded for this filter yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredErrorItems.map((item) => (
            <div key={item.key} className="p-4 rounded-2xl bg-[#071320]/80 border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#00c3ff]/10 text-[#00c3ff] text-[10px] font-bold uppercase">
                    {item.group === 'cambridge' ? 'Cambridge FCE' : 'Grammar'}
                  </span>
                  <span className="text-[11px] text-[#a0a0a0] font-semibold">
                    {item.source_exercise?.replace(/_/g, ' ')} · {item.category}
                  </span>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${BADGE_STYLES[item.status] || BADGE_STYLES.new}`}>
                  {item.status} ({item.occurrences}x)
                </span>
              </div>

              <p className="text-sm font-bold text-white leading-snug">{item.prompt}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                <div className="p-2 rounded-lg bg-rose-950/30 border border-rose-500/20 text-rose-200">
                  <span className="block text-[10px] uppercase font-bold text-rose-400">Your Answer</span>
                  <span className="break-words">{item.last_user_input || '—'}</span>
                </div>
                <div className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-emerald-200">
                  <span className="block text-[10px] uppercase font-bold text-emerald-400">Correct Answer</span>
                  <span className="break-words">{item.correct_answer || '—'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
