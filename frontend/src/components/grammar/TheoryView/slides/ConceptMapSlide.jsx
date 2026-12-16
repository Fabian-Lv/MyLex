import React from 'react';
import { motion } from 'framer-motion';
import { FaSitemap, FaArrowRight } from 'react-icons/fa';

export default function ConceptMapSlide({
  slide,
  onJumpToSlide,
  revealedStep = 0,
  activeStep = null
}) {
  return (
    <div className="space-y-6">
      {/* Concept Hub Node (Step 0) */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className={`relative mx-auto max-w-3xl p-6 md:p-8 rounded-3xl bg-gradient-to-br from-[#071320] to-slate-950 border-2 text-center space-y-3 transition-all ${
          activeStep === 0
            ? 'border-[#00c3ff] shadow-[0_0_40px_rgba(0,195,255,0.3)]'
            : 'border-[#00c3ff]/60 shadow-[0_0_35px_rgba(0,195,255,0.18)]'
        }`}
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00c3ff]/15 border border-[#00c3ff]/30 text-[#00c3ff] text-[11px] font-black uppercase tracking-widest">
          <FaSitemap />
          <span>Concept Map · {slide.conceptIndex} of {slide.totalConcepts}</span>
        </div>

        <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight">
          {slide.concept}
        </h2>

        <p className="text-sm md:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
          {slide.content}
        </p>
      </motion.div>

      {/* Visual Concept Map Connector Stem & Rule Nodes (Revealed one by one from Step 1) */}
      {revealedStep >= 1 && (
        <>
          <motion.div
            initial={{ opacity: 0, scaleY: 0.5 }}
            animate={{ opacity: 1, scaleY: 1 }}
            className="flex flex-col items-center origin-top"
          >
            <div className="w-0.5 h-5 bg-gradient-to-b from-[#00c3ff] to-[#00c3ff]/40" />
            <div className="w-3/4 max-w-2xl h-0.5 bg-[#00c3ff]/30 rounded-full hidden sm:block" />
          </motion.div>

          <div className="space-y-4">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400">
              Click any element below to open its full-page rule
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
              {slide.ruleNodes.map((node, nIdx) => {
                const stepIdx = nIdx + 1;
                if (revealedStep < stepIdx) return null;
                const isSpeakingNow = activeStep === stepIdx;

                return (
                  <motion.button
                    key={nIdx}
                    type="button"
                    initial={{ opacity: 0, y: 15, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    onClick={() => onJumpToSlide(node.slideIndex)}
                    className={`group relative p-5 rounded-2xl bg-slate-950/90 border-2 transition-all text-left flex flex-col justify-between gap-4 cursor-pointer shadow-lg hover:-translate-y-1 ${
                      isSpeakingNow
                        ? 'border-[#00c3ff] bg-[#00c3ff]/10 shadow-[0_0_28px_rgba(0,195,255,0.28)]'
                        : 'border-slate-800 hover:border-[#00c3ff] hover:bg-[#00c3ff]/10 hover:shadow-[0_0_25px_rgba(0,195,255,0.22)]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="w-7 h-7 rounded-lg bg-[#00c3ff]/15 text-[#00c3ff] border border-[#00c3ff]/30 text-xs font-black flex items-center justify-center">
                        0{node.ruleNumber}
                      </span>
                      <FaArrowRight className="text-xs text-slate-500 group-hover:text-[#00c3ff] group-hover:translate-x-1 transition-all" />
                    </div>

                    <div className="text-lg md:text-xl font-black text-white group-hover:text-[#00c3ff] transition-colors leading-snug">
                      {node.word}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
