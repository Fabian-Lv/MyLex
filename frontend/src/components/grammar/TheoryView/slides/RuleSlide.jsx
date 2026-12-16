import React from 'react';
import { motion } from 'framer-motion';
import { FaSitemap, FaVolumeUp, FaCheck, FaInfoCircle } from 'react-icons/fa';

export default function RuleSlide({
  slide,
  onJumpToSlide,
  onPlayStep,
  revealedStep = 0,
  activeStep = null
}) {
  return (
    <div className="space-y-8 my-auto">
      {/* Breadcrumb Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => onJumpToSlide(slide.conceptMapSlideIndex)}
            className="px-3 py-1 rounded-full bg-slate-800 hover:bg-[#00c3ff]/20 text-slate-300 hover:text-[#00c3ff] border border-slate-700 hover:border-[#00c3ff]/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <FaSitemap className="text-[11px]" />
            <span>Concept Map</span>
          </button>
          <span className="text-xs font-bold text-slate-400">
            {slide.conceptTitle}
          </span>
        </div>

        <span className="text-xs font-black uppercase tracking-widest text-[#00c3ff] px-3 py-1 rounded-full bg-[#00c3ff]/10 border border-[#00c3ff]/30">
          Rule {slide.ruleIndex} of {slide.totalRulesInConcept}
        </span>
      </div>

      {/* Rule Word Title & Core Rule Description (Step 0) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className={`p-6 md:p-8 rounded-3xl bg-slate-950/90 border space-y-4 transition-all ${
          activeStep === 0
            ? 'border-[#00c3ff] shadow-[0_0_35px_rgba(0,195,255,0.24)]'
            : 'border-[#00c3ff]/40 shadow-[0_0_30px_rgba(0,195,255,0.1)]'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-3xl md:text-5xl font-black text-[#00c3ff] tracking-tight leading-tight">
            {slide.data.word}
          </h2>
          <button
            type="button"
            onClick={() => onPlayStep(0)}
            title="Listen to rule explanation"
            className="p-3 rounded-xl bg-[#00c3ff]/15 text-[#00c3ff] hover:bg-[#00c3ff]/25 border border-[#00c3ff]/30 text-sm transition-all shrink-0 cursor-pointer"
          >
            <FaVolumeUp />
          </button>
        </div>

        <p className="text-lg md:text-2xl text-white font-medium leading-relaxed">
          {slide.data.rule}
        </p>
      </motion.div>

      {/* Dedicated Examples for This Rule (Revealed one by one from Step 1) */}
      {revealedStep >= 1 && slide.data.examples && slide.data.examples.length > 0 && (
        <div className="space-y-3">
          <motion.h3
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2"
          >
            <FaCheck /> Contextual Examples ({slide.data.examples.length})
          </motion.h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {slide.data.examples.map((ex, eIdx) => {
              const stepIdx = eIdx + 1;
              if (revealedStep < stepIdx) return null;

              const sentence = typeof ex === 'string' ? ex : ex.sentence;
              const explanation = typeof ex === 'string' ? null : ex.explanation;
              const isSpeakingNow = activeStep === stepIdx;

              return (
                <motion.div
                  key={eIdx}
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className={`p-5 md:p-6 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 border transition-all space-y-3 shadow-lg flex flex-col justify-between ${
                    isSpeakingNow
                      ? 'border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.28)]'
                      : 'border-emerald-500/35 hover:border-emerald-400/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-base md:text-lg font-bold text-white leading-snug">
                      "{sentence}"
                    </p>
                    <button
                      type="button"
                      onClick={() => onPlayStep(stepIdx)}
                      title="Listen to native pronunciation"
                      className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40 text-xs transition-all shrink-0 active:scale-95 cursor-pointer"
                    >
                      <FaVolumeUp />
                    </button>
                  </div>

                  {explanation && (
                    <p className="text-xs md:text-sm text-slate-300 flex items-start gap-2 pt-3 border-t border-slate-800/80">
                      <FaInfoCircle className="text-emerald-400 mt-0.5 shrink-0" />
                      <span>{explanation}</span>
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
