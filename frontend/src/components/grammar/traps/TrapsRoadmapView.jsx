import { motion } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import { FaBookOpen, FaPlay, FaTrophy } from 'react-icons/fa';
import { TRAPS_ROADMAP_PILLARS } from '../../../data/trapsRoadmapData';
import TheoryView from '../TheoryView';

export default function TrapsRoadmapView({
  selectedPillar,
  setSelectedPillar,
  loading,
  masteredCount,
  onStartPillarPractice,
  onGoToSetupWithCategory
}) {
  if (selectedPillar) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedPillar(null)}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#a0a0a0] hover:text-[#00c3ff] transition-colors cursor-pointer"
          >
            <GrPrevious /> Back to Traps Roadmap
          </button>
          <span className="text-xs font-bold text-[#00c3ff] px-3 py-1 rounded-full bg-[#00c3ff]/10 border border-[#00c3ff]/30">
            {selectedPillar.level_range}
          </span>
        </div>

        <TheoryView
          theory={selectedPillar}
          onContinueToExercises={() => onStartPillarPractice(selectedPillar.practice_category || 'all')}
        />
      </div>
    );
  }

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

      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0b1e36] via-[#071320] to-[#0f2338] border border-[#00c3ff]/30 space-y-2">
        <h2 className="text-xl md:text-2xl font-black text-white">
          Grammar Traps Roadmap (English Theory)
        </h2>
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed max-w-2xl">
          Learn the rules behind every common English trap before starting exercises. Select any pillar below to study interactive concept slides in English.
        </p>
      </div>

      <div className="space-y-4">
        {TRAPS_ROADMAP_PILLARS.map((pillar, idx) => {
          const rulesCount = pillar.concepts.reduce((sum, c) => sum + (c.rules?.length || 0), 0);

          return (
            <motion.div
              key={pillar.topic_slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="p-5 md:p-6 rounded-2xl bg-[#0e0c1d]/80 border border-white/10 hover:border-[#00c3ff]/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#00c3ff]/15 border border-[#00c3ff]/40 text-[#00c3ff] font-black text-sm flex items-center justify-center shrink-0">
                  {pillar.order_index}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base md:text-lg font-bold text-white">{pillar.title}</h3>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-[#00c3ff] border border-slate-700">
                      {pillar.level_range}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">{rulesCount} rules</span>
                  </div>
                  <p className="text-xs text-slate-300 max-w-xl leading-relaxed">{pillar.summary}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => setSelectedPillar(pillar)}
                  className="px-4 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FaBookOpen />
                  <span>Read Theory</span>
                </button>
                <button
                  onClick={() => onGoToSetupWithCategory(pillar.practice_category || 'all')}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FaPlay className="text-[10px] text-[#00c3ff]" />
                  <span>Practice</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
