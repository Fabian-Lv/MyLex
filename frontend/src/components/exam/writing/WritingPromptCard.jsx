import { motion } from 'framer-motion';
import { FaCheckCircle } from 'react-icons/fa';

export default function WritingPromptCard({ promptData, currentText }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <span className="px-3 py-1 rounded-full bg-[#00c3ff]/10 text-[#00c3ff] text-xs font-extrabold uppercase tracking-wider border border-[#00c3ff]/30">
          {promptData.format_type.toUpperCase()}
        </span>
        <span className="text-xs text-slate-400 font-semibold">140 – 190 words</span>
      </div>

      <h2 className="text-xl md:text-2xl font-extrabold text-white">{promptData.title}</h2>
      <div className="text-sm md:text-base text-slate-300 leading-relaxed whitespace-pre-line bg-slate-800/40 p-4 rounded-xl border border-slate-700/60">
        {promptData.topic_prompt}
      </div>

      {promptData.user_random_words?.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <span>
              Incorporate these {promptData.user_random_words.length} words &amp; error targets from your vocabulary:
            </span>
          </span>
          <div className="flex flex-wrap gap-2">
            {promptData.user_random_words.map((w, wIdx) => {
              const isUsed = currentText.toLowerCase().includes(w.toLowerCase());
              return (
                <span
                  key={wIdx}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                    isUsed
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {isUsed && <FaCheckCircle className="text-emerald-400" />}
                  <span>{w}</span>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
