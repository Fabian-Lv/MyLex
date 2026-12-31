import { FaCheckCircle, FaHeadphones, FaArrowRight } from 'react-icons/fa';

export default function ExercisesSlide({ onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <FaCheckCircle />
            <span>Question-by-Question Exercises</span>
          </div>
          <h4 className="text-lg font-bold text-white">Guided Grammar Practice</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Pick one or multiple topics and solve focused exercises. You can start even without selecting a vocabulary list and get instant explanations for why each answer is right.
          </p>
          <ul className="text-xs text-slate-300 space-y-1.5 pt-2">
            <li className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Step-by-step navigation with progress tracking.</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Grammar explanations on every mistake.</span>
            </li>
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-[#00c3ff] text-xs font-bold uppercase tracking-wider">
            <FaHeadphones />
            <span>Phonetic &amp; Auditory Training</span>
          </div>
          <h4 className="text-lg font-bold text-white">Listening Practice</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Listen to native English audio clips and answer comprehension questions. Afterwards, review the interactive transcript and flag difficult words to save them to your error profile.
          </p>
          <ul className="text-xs text-slate-300 space-y-1.5 pt-2">
            <li className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00c3ff]" />
              <span>Maximum of 2 plays faithful to the official exam format.</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00c3ff]" />
              <span>Detection and logging of confusing words.</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => onNavigate('/app/grammar')}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>Go to Grammar Practice</span>
          <FaArrowRight />
        </button>
        <button
          onClick={() => onNavigate('/app/grammar/traps')}
          className="px-5 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,195,255,0.3)]"
        >
          <span>Train Traps (Easy to Hard)</span>
          <FaArrowRight />
        </button>
        <button
          onClick={() => onNavigate('/app/games/listening')}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 border border-slate-700 cursor-pointer"
        >
          <FaHeadphones className="text-[#00c3ff]" />
          <span>Go to Listening Practice</span>
        </button>
      </div>
    </div>
  );
}
