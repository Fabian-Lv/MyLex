import { FaExclamationTriangle } from 'react-icons/fa';

export default function SpeakingHeaderControls({ viewMode, onSelectPractice, onSelectErrors }) {
  return (
    <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-700">
      <button
        onClick={onSelectPractice}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
          viewMode === 'practice' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-white'
        }`}
      >
        Practice
      </button>
      <button
        onClick={onSelectErrors}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
          viewMode === 'errors' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-[#00c3ff]'
        }`}
      >
        <FaExclamationTriangle className="text-[10px]" /> My Errors
      </button>
    </div>
  );
}
