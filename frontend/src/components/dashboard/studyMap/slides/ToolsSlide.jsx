import { FaSearch, FaVolumeUp, FaChartLine, FaArrowRight } from 'react-icons/fa';

const TOOLS = [
  {
    icon: FaSearch,
    title: 'Global Dictionary',
    description: 'Look up any English term to see its part of speech, CEFR level (A1-C2), exact definitions, and phonetic pronunciation.'
  },
  {
    icon: FaVolumeUp,
    title: 'Pronunciation Studio',
    description: 'Enter any phrase or long text to hear native British or American pronunciation at controlled speed.'
  },
  {
    icon: FaChartLine,
    title: 'Error Profile & Streak',
    description: 'Monitor your weekly activity curve, accuracy percentage per game, and the words or structures you struggle with most.'
  }
];

export default function ToolsSlide({ onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <div key={tool.title} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#00c3ff]/10 text-[#00c3ff] flex items-center justify-center text-base">
                <Icon />
              </div>
              <h4 className="text-base font-bold text-white">{tool.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{tool.description}</p>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => onNavigate('/app/statistics')}
          className="px-5 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>View My Statistics</span>
          <FaArrowRight />
        </button>
        <button
          onClick={() => onNavigate('/app/dictionary')}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all border border-slate-700 cursor-pointer"
        >
          <span>Open Dictionary</span>
        </button>
      </div>
    </div>
  );
}
