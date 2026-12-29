import { FaDatabase, FaPlay } from 'react-icons/fa';
import { GiParrotHead } from 'react-icons/gi';
import aiSvg from '../../../assets/icons/AI.svg';

export default function ReadingStartPanel({ partNumber, mode, onSelectMode, onStart }) {
  return (
    <div className="p-8 md:p-12 rounded-3xl bg-slate-900/80 border border-[#00c3ff]/30 text-center space-y-5 shadow-xl">
      <span className="inline-block px-3 py-1 rounded-full bg-[#00c3ff]/15 text-[#00c3ff] text-[11px] font-black uppercase tracking-wider border border-[#00c3ff]/30">
        {mode === 'ai' ? 'AI Custom Generation' : 'Adaptive Bank Selection'}
      </span>
      <h2 className="text-2xl font-black text-white">
        Reading &amp; Use of English · Part {partNumber}
      </h2>
      <p className="text-xs md:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
        {mode === 'ai'
          ? 'Creating with AI generates a personalized Cambridge B2 exercise built around your vocabulary and past mistakes.'
          : 'Bank mode selects an exercise from our curated question bank, prioritizing sections where you had previous errors.'}
      </p>

      <div className="flex justify-center">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-700">
          <button
            type="button"
            onClick={() => onSelectMode('bank')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              mode === 'bank'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaDatabase /> Bank
          </button>
          <button
            type="button"
            onClick={() => onSelectMode('ai')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              mode === 'ai'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GiParrotHead className="text-sm" /> AI Custom
          </button>
        </div>
      </div>

      <div className="flex justify-center items-center pt-2">
        <button
          onClick={() => onStart(mode)}
          className={`relative overflow-visible py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all inline-flex items-center gap-2 cursor-pointer ${
            mode === 'ai' ? 'pl-14 pr-7' : 'px-7'
          }`}
        >
          {mode === 'ai' && (
            <img
              src={aiSvg}
              alt="AI"
              className="absolute -left-1 -top-3.5 w-14 h-14 object-contain drop-shadow-[0_4px_10px_rgba(0,195,255,0.45)] pointer-events-none select-none"
            />
          )}
          <FaPlay />
          <span>{mode === 'ai' ? 'Generate' : `Start Part ${partNumber}`}</span>
        </button>
      </div>
    </div>
  );
}
