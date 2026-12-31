import { FaCalendarAlt, FaArrowRight } from 'react-icons/fa';

const PHASES = [
  {
    weeks: 'Weeks 01 to 04',
    badgeClass: 'bg-[#00c3ff]/10 text-[#00c3ff] border-[#00c3ff]/30',
    iconClass: 'text-[#00c3ff]',
    title: 'Phase 1: Solid Foundations',
    bullets: [
      'Master Pillars 1 to 4 of the Grammar Roadmap (Verb tenses and sentence structures).',
      'Build your first 3 thematic vocabulary lists (20-30 words each).',
      'Complete Listening Practice sessions twice a week.'
    ]
  },
  {
    weeks: 'Weeks 05 to 08',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    iconClass: 'text-emerald-400',
    title: 'Phase 2: B2 Structures & Collocations',
    bullets: [
      'Complete Pillars 5 to 8 (Modals, passive voice, conditionals, and relative clauses).',
      'Start Cambridge Reading & Use of English (Parts 1, 2, 3, and 4).',
      'Eliminate recurring linguistic traps in your error profile.'
    ]
  },
  {
    weeks: 'Weeks 09 to 12',
    badgeClass: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    iconClass: 'text-cyan-300',
    title: 'Phase 3: Simulation & Production',
    bullets: [
      'Pillars 9 to 11 (Inversion, reported speech, and advanced C1 structures).',
      'Write 2 full essays per week in Writing FCE (140-190 words).',
      'Complete AI Speaking mock tests with real-time phonetic feedback.'
    ]
  }
];

export default function Roadmap12WeeksSlide({ onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PHASES.map((phase) => (
          <div key={phase.weeks} className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider border ${phase.badgeClass}`}>
                {phase.weeks}
              </span>
              <FaCalendarAlt className={phase.iconClass} />
            </div>
            <h4 className="text-lg font-bold text-white">{phase.title}</h4>
            <ul className="text-xs text-slate-300 space-y-2">
              {phase.bullets.map((bullet) => (
                <li key={bullet}>• {bullet}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#00c3ff]/10 to-emerald-500/10 border border-[#00c3ff]/30 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h5 className="text-base font-bold text-white">You are ready to start today</h5>
          <p className="text-xs text-slate-300">Take the first step by exploring the theory or checking your level in the exam hub.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate('/app/grammar/roadmap')}
            className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Go to Roadmap</span>
            <FaArrowRight />
          </button>
          <button
            onClick={() => onNavigate('/app/dashboard')}
            className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all border border-slate-700 cursor-pointer"
          >
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
}
