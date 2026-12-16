import React from 'react';
import { FaQuestionCircle } from 'react-icons/fa';

export default function DashboardFilters({ filterTabs, activeTab, setActiveTab, onHowToStart }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-8">
      <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${activeTab === tab.id
              ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] scale-105'
              : 'bg-[#0e0c1d]/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
          >
            {tab.label}
          </button>
        ))}
        {activeTab !== 'all' && (
          <button
            onClick={() => setActiveTab('all')}
            className="text-xs text-[#00c3ff] hover:underline font-bold px-2 whitespace-nowrap cursor-pointer"
          >
            View all
          </button>
        )}
      </div>

      <button
        onClick={onHowToStart}
        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,195,255,0.3)] transition-all flex items-center gap-2 cursor-pointer self-start md:self-auto shrink-0"
      >
        <FaQuestionCircle className="text-sm" />
        <span>How to start?</span>
      </button>
    </div>
  );
}
