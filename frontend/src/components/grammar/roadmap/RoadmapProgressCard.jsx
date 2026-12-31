import { motion } from 'framer-motion';
import { FaFire } from 'react-icons/fa';

export default function RoadmapProgressCard({ overallProgress }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-2xl bg-gradient-to-r from-slate-900/90 to-[#0b1e36]/90 border border-[#00c3ff]/30 shadow-[0_0_25px_rgba(0,195,255,0.1)] flex flex-col md:flex-row items-center justify-between gap-6"
    >
      <div className="space-y-1 text-center md:text-left">
        <h2 className="text-xl font-bold text-white flex items-center justify-center md:justify-start gap-2">
          <FaFire className="text-[#00c3ff]" />
          <span>Overall Roadmap Mastery</span>
        </h2>
        <p className="text-xs text-gray-400">
          Complete theory and adaptive practice across all 11 core grammar pillars.
        </p>
      </div>

      <div className="flex items-center gap-4 w-full md:w-auto">
        <div className="flex-1 md:w-48 bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700">
          <div
            className="bg-gradient-to-r from-[#00c3ff] to-emerald-400 h-full rounded-full transition-all duration-700"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <span className="font-extrabold text-lg text-[#00c3ff] min-w-[3rem] text-right">
          {overallProgress}%
        </span>
      </div>
    </motion.div>
  );
}
