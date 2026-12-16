import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import { FaLock, FaCheckCircle, FaPlay, FaFire, FaBookOpen } from 'react-icons/fa';
import { roadmapService } from '../../services/roadmapService';

export default function GrammarRoadmap() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [topics, setTopics] = useState([]);
  const [overallProgress, setOverallProgress] = useState(0);

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      const data = await roadmapService.getRoadmapOverview();
      setTopics(data.topics || []);
      setOverallProgress(data.overall_progress || 0);
    } catch (err) {
      console.error('Failed to load roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
        <div className="flex w-full md:w-auto justify-between items-center">
          <button
            onClick={() => navigate('/app/grammar')}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Grammar Menu
          </button>
        </div>

        <div className="flex items-center gap-3">
          <h1 className="text-xl md:text-2xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] flex items-center gap-2">
            Grammar <span className="text-[#00c3ff]">Roadmap</span>
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-[#00c3ff]/10 text-[#00c3ff] text-xs font-bold border border-[#00c3ff]/30">
            A1 → C2
          </span>
        </div>

        <div className="w-24 hidden md:block" />
      </header>

      {/* Main Content */}
      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-8">
        {/* Progress Card */}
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

        {/* Roadmap Nodes List */}
        {loading ? (
          <div className="py-20 text-center text-gray-400 space-y-3">
            <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Loading roadmap curriculum...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {topics.map((t, idx) => {
              const isLocked = t.status === 'locked';
              const isMastered = t.status === 'mastered';
              const isInProgress = t.status === 'in_progress';

              return (
                <motion.div
                  key={t.topic_slug}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => {
                    navigate(`/app/grammar/topic/${t.topic_slug}`);
                  }}
                  className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row items-center justify-between gap-4 cursor-pointer ${
                    isMastered
                      ? 'bg-emerald-950/20 border-emerald-500/40 hover:border-emerald-400/80 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                      : 'bg-slate-900/80 border-[#00c3ff]/40 hover:border-[#00c3ff] shadow-[0_0_20px_rgba(0,195,255,0.15)] ring-1 ring-[#00c3ff]/20'
                  }`}
                >
                  {/* Left: Step number & Title */}
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm border ${
                        isMastered
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                          : 'bg-[#00c3ff]/20 text-[#00c3ff] border-[#00c3ff]/50'
                      }`}
                    >
                      {isMastered ? <FaCheckCircle /> : idx + 1}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base md:text-lg text-white">
                          {t.title}
                        </h3>
                        <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                          {t.level_range}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1 max-w-md">
                        {t.summary}
                      </p>
                    </div>
                  </div>

                  {/* Right: Mastery and CTA */}
                  <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
                    <div className="text-left md:text-right">
                      <div className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
                        Mastery
                      </div>
                      <div
                        className={`text-sm font-extrabold ${
                          isMastered
                            ? 'text-emerald-400'
                            : isInProgress
                            ? 'text-[#00c3ff]'
                            : 'text-slate-500'
                        }`}
                      >
                        {Math.round(t.mastery_score * 100)}%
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
            })}
          </div>
        )}
      </div>
    </div>
  );
}
