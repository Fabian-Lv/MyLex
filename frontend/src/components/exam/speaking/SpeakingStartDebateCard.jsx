import { motion } from 'framer-motion';
import { FaPlay } from 'react-icons/fa';

export default function SpeakingStartDebateCard({ prompt, onStart }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 md:p-10 rounded-3xl bg-slate-900/90 border border-[#00c3ff]/30 shadow-2xl text-center space-y-6"
    >
      <span className="inline-block px-3 py-1 rounded-full bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-xs uppercase font-extrabold tracking-widest text-[#00c3ff]">
        Parts 3 &amp; 4 · Collaborative Task &amp; Discussion
      </span>
      <h2 className="text-2xl md:text-3xl font-extrabold text-white">
        Ready to Start Your Collaborative Debate?
      </h2>
      <p className="text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
        Press Start to read the discussion options and decide who speaks first.
      </p>

      <div>
        <button
          type="button"
          onClick={onStart}
          disabled={!prompt}
          className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <FaPlay />
          <span>Start</span>
        </button>
      </div>
    </motion.div>
  );
}
