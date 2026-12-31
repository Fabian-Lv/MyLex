import { motion } from 'framer-motion';
import { FaLock, FaCheckCircle, FaPlay } from 'react-icons/fa';

export default function RoadmapTopicCard({ topic, index, onSelect }) {
  const isLocked = topic.status === 'locked';
  const isMastered = topic.status === 'mastered';
  const isInProgress = topic.status === 'in_progress';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={() => onSelect(topic.topic_slug)}
      className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row items-center justify-between gap-4 cursor-pointer ${
        isMastered
          ? 'bg-emerald-950/20 border-emerald-500/40 hover:border-emerald-400/80 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
          : 'bg-slate-900/80 border-[#00c3ff]/40 hover:border-[#00c3ff] shadow-[0_0_20px_rgba(0,195,255,0.15)] ring-1 ring-[#00c3ff]/20'
      }`}
    >
      <div className="flex items-center gap-4 w-full md:w-auto">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm border ${
            isMastered
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
              : 'bg-[#00c3ff]/20 text-[#00c3ff] border-[#00c3ff]/50'
          }`}
        >
          {isMastered ? <FaCheckCircle /> : index + 1}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-base md:text-lg text-white">{topic.title}</h3>
            <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
              {topic.level_range}
            </span>
          </div>
          <p className="text-xs text-slate-400 line-clamp-1 max-w-md">{topic.summary}</p>
        </div>
      </div>

      <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
        <div className="text-left md:text-right">
          <div className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Mastery</div>
          <div
            className={`text-sm font-extrabold ${
              isMastered
                ? 'text-emerald-400'
                : isInProgress
                ? 'text-[#00c3ff]'
                : 'text-slate-500'
            }`}
          >
            {Math.round(topic.mastery_score * 100)}%
          </div>
        </div>

        <button
          disabled={isLocked}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            isLocked
              ? 'bg-slate-800 text-slate-600'
              : isMastered
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
              : 'bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.3)] hover:brightness-110'
          }`}
        >
          {isLocked ? (
            <>
              <FaLock /> Locked
            </>
          ) : isMastered ? (
            <>
              <FaCheckCircle /> Review
            </>
          ) : (
            <>
              <FaPlay /> Continue
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
