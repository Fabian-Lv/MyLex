import React from 'react';
import { motion } from 'framer-motion';
import { FaBookOpen, FaLayerGroup } from 'react-icons/fa';

export default function IntroSlide({
  slide,
  concepts,
  conceptSlideMap,
  onJumpToSlide,
  revealedStep = 0,
  activeStep = null
}) {
  return (
    <div className="space-y-8 my-auto">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className={`space-y-4 rounded-2xl p-2 -m-2 transition-all ${
          activeStep === 0 ? 'ring-1 ring-[#00c3ff]/40 bg-[#00c3ff]/5' : ''
        }`}
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00c3ff]/15 border border-[#00c3ff]/30 text-[#00c3ff] text-xs font-black uppercase tracking-widest">
          <FaBookOpen />
          <span>Level {slide.level}</span>
        </div>

        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
          {slide.title}
        </h1>

        <p className="text-lg md:text-xl text-slate-300 leading-relaxed max-w-3xl font-normal">
          {slide.summary}
        </p>
      </motion.div>

      {/* Presentation Agenda Grid (Revealed step-by-step in sync with voice) */}
      {revealedStep >= 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3 pt-2"
        >
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#00c3ff] flex items-center gap-2">
            <FaLayerGroup /> Core Grammar Concepts ({slide.conceptsCount})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {concepts.map((c, cIdx) => {
              const stepIdx = cIdx + 1;
              if (revealedStep < stepIdx) return null;
              const isSpeakingNow = activeStep === stepIdx;

              return (
                <motion.div
                  key={cIdx}
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => onJumpToSlide(conceptSlideMap[cIdx])}
                  className={`cursor-pointer p-4 rounded-2xl bg-slate-950/80 border transition-all group ${
                    isSpeakingNow
                      ? 'border-[#00c3ff] bg-[#00c3ff]/10 shadow-[0_0_24px_rgba(0,195,255,0.22)]'
                      : 'border-slate-800 hover:border-[#00c3ff]/60 hover:bg-slate-800/60'
                  }`}
                >
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 group-hover:text-[#00c3ff] block mb-1">
                    Concept {cIdx + 1} · {c.normalizedRules.length} rules
                  </span>
                  <h4 className="text-sm font-bold text-white group-hover:translate-x-0.5 transition-transform">
                    {c.concept}
                  </h4>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
