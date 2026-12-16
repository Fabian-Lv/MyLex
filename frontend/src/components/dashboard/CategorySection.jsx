import React from 'react';
import ModuleCard from './ModuleCard';

export default function CategorySection({ catName, items, navigate, loading, lists, words }) {
  return (
    <section className="mb-14 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b-2 border-[#00c3ff]/30 pb-3 mb-6 gap-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
            {catName}
          </h2>
        </div>

        <div className="text-xs font-bold text-slate-400 bg-slate-900/80 px-3 py-1 rounded-full border border-slate-800 self-start md:self-auto">
          {items.length} modules available
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[25px] justify-items-center">
        {items.map((card) => (
          <ModuleCard
            key={card.title}
            card={card}
            navigate={navigate}
            loading={loading}
            lists={lists}
            words={words}
          />
        ))}
      </div>
    </section>
  );
}
