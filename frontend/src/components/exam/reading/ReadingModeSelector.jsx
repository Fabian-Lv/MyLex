import { FaDatabase, FaRedo } from 'react-icons/fa';
import { GiParrotHead } from 'react-icons/gi';

export default function ReadingModeSelector({ mode, onSelectMode }) {
  return (
    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-700">
      <button
        onClick={() => onSelectMode('bank')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
          mode === 'bank'
            ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <FaDatabase /> Bank
      </button>
      <button
        onClick={() => onSelectMode('ai')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
          mode === 'ai'
            ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <GiParrotHead className="text-sm" /> AI Custom
      </button>
      <button
        onClick={() => onSelectMode('errors')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
          mode === 'errors'
            ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
            : 'text-slate-400 hover:text-[#00c3ff]'
        }`}
      >
        <FaRedo /> Errors Review
      </button>
    </div>
  );
}
