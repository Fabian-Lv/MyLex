import { motion } from 'framer-motion';
import { MdNotStarted } from 'react-icons/md';

export default function GrammarRoadmapBanner({ onExplore }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mb-8 p-6 rounded-[28px] bg-gradient-to-r from-[#0b1e36] via-[#071320] to-[#0d2238] border border-[#00c3ff]/40 flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <div className="space-y-1 text-center sm:text-left">
        <h2 className="text-xl md:text-2xl font-extrabold text-white">
          Grammar <span className="text-[#00c3ff]">Roadmap</span>
        </h2>
        <p className="text-xs md:text-sm text-gray-300 max-w-lg">
          Master theory, practice without penalty, and unlock adaptive sessions where errors are tracked using spaced repetition.
        </p>
      </div>

      <button
        onClick={onExplore}
        className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs md:text-sm uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.3)] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
      >
        <span>Explore Roadmap</span>
        <MdNotStarted className="text-lg" />
      </button>
    </motion.div>
  );
}
