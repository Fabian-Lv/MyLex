export default function FilterSummaryCards({ summary }) {
  if (!summary) return null;

  const cards = [
    { label: 'Total Played', value: summary.totalPlayed, valueClass: 'text-white', borderClass: 'border-[#00c3ff]/10' },
    { label: 'Avg Accuracy', value: `${summary.avgAccuracy}%`, valueClass: 'text-[#00c3ff]', borderClass: 'border-[#00c3ff]/10' },
    { label: 'Mistakes', value: summary.mistakes, valueClass: 'text-white', borderClass: 'border-white/10' },
    { label: 'Active Words', value: summary.activeWords, valueClass: 'text-[#00c3ff]', borderClass: 'border-[#00c3ff]/10' }
  ];

  return (
    <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`bg-[#0e0c1d]/60 border ${card.borderClass} p-4 rounded-2xl flex flex-col items-center`}
        >
          <span className="text-[10px] text-[#a0a0a0] font-bold uppercase tracking-widest mb-1">
            {card.label}
          </span>
          <span className={`text-2xl font-black ${card.valueClass}`}>{card.value}</span>
        </div>
      ))}
    </section>
  );
}
