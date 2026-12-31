import { FaArrowRight } from 'react-icons/fa';

const FEATURES = [
  {
    eyebrow: 'Modular Structure',
    title: '11 Core Pillars',
    description: 'From verb tenses and modals to complex structures such as passive voice, conditionals, and relative clauses.'
  },
  {
    eyebrow: 'Dynamic Format',
    title: 'Interactive Slides',
    description: 'Each concept features detailed explanations, grammar formulas, contextual examples, and common mistake breakdowns.'
  },
  {
    eyebrow: 'Full Availability',
    title: 'Open Access',
    description: 'All theory is unlocked from day one so you can review any topic whenever you need it.'
  }
];

export default function TheorySlide({ onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {FEATURES.map((item) => (
          <div key={item.title} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="text-xs font-bold text-[#00c3ff] uppercase tracking-wider">{item.eyebrow}</div>
            <h4 className="text-base font-bold text-white">{item.title}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>

      <div className="p-5 rounded-2xl bg-[#00c3ff]/10 border border-[#00c3ff]/30 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h5 className="text-sm font-bold text-white">Start by exploring the Roadmap</h5>
          <p className="text-xs text-slate-300">Progress topic by topic or review specific concepts in the study slides.</p>
        </div>
        <button
          onClick={() => onNavigate('/app/grammar/roadmap')}
          className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <span>Open Grammar Roadmap</span>
          <FaArrowRight />
        </button>
      </div>
    </div>
  );
}
