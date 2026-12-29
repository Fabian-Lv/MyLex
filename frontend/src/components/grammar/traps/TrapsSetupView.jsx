import { motion } from 'framer-motion';
import { FaFilter, FaLayerGroup, FaPlay, FaRedo, FaTrophy } from 'react-icons/fa';

const LEVELS = ['all', 'A1', 'A2', 'B1', 'B2', 'C1'];
const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'subject_verb_agreement', label: 'Agreement' },
  { id: 'preposition', label: 'Prepositions' },
  { id: 'false_friend', label: 'False Friends' },
  { id: 'collocation', label: 'Collocations' },
  { id: 'transformation', label: 'Transformations' },
  { id: 'confusable', label: 'Confusables' }
];
const SESSION_SIZES = [5, 10, 15];

export default function TrapsSetupView({
  loading,
  masteredCount,
  selectedLevel,
  setSelectedLevel,
  selectedCategory,
  setSelectedCategory,
  sessionSize,
  setSessionSize,
  sessionNotice,
  setSessionNotice,
  startingSession,
  onStartSession
}) {
  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <div className="w-full max-w-sm p-5 rounded-2xl bg-[#0e0c1d]/85 border border-emerald-500/30 flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">
              Mastered Traps
            </span>
            <p className="text-3xl font-black text-white mt-1">{loading ? '...' : masteredCount}</p>
            <span className="text-[11px] text-slate-400">2+ consecutive hits</span>
          </div>
          <FaTrophy className="text-emerald-400/60 text-3xl" />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 md:p-8 rounded-[28px] bg-gradient-to-r from-[#0b1e36] via-[#071320] to-[#0f2338] border border-[#00c3ff]/30 shadow-[0_0_30px_rgba(0,195,255,0.12)] space-y-5"
      >
        <div className="space-y-2">
          <h2 className="text-2xl md:text-3xl font-black text-white">Smart Grammar Traps Session</h2>
          <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Choose your filters and press Start. The system selects a focused batch of traps tailored to your progress.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <FaFilter className="text-[#00c3ff]" />
            <span>Session Filters &amp; Size</span>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-slate-400 mr-1">Level:</span>
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    setSelectedLevel(lvl);
                    setSessionNotice('');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedLevel === lvl
                      ? 'bg-[#00c3ff] text-slate-950 shadow-sm'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {lvl === 'all' ? 'All Levels' : lvl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-slate-400 mr-1">Category:</span>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setSessionNotice('');
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-slate-400 mr-1 flex items-center gap-1">
                <FaLayerGroup className="text-[#00c3ff]" /> Exercises per session:
              </span>
              {SESSION_SIZES.map((count) => (
                <button
                  key={count}
                  onClick={() => setSessionSize(count)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    sessionSize === count
                      ? 'bg-[#00c3ff] text-slate-950 shadow-sm'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
        </div>

        {sessionNotice && (
          <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-xs text-rose-200">
            {sessionNotice}
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            disabled={startingSession}
            onClick={() => onStartSession('adaptive')}
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,195,255,0.4)] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <FaPlay />
            <span>{startingSession ? 'Selecting...' : 'Start Practice'}</span>
          </button>

          <button
            disabled={startingSession}
            onClick={() => onStartSession('errors_only')}
            className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <FaRedo className="text-rose-400" />
            <span>Practice Previous Mistakes</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
