import React from 'react';
import { motion } from 'framer-motion';
import { FaTimesCircle, FaCheckCircle, FaVolumeUp, FaInfoCircle } from 'react-icons/fa';

export default function MistakeSlide({
  slide,
  onPlayStep,
  revealedStep = 0,
  activeStep = null
}) {
  return (
    <div className="space-y-6">
      {/* Step 0: Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`space-y-2 border-b border-slate-800 pb-4 rounded-xl p-2 -m-2 transition-all ${
          activeStep === 0 ? 'bg-rose-500/5 ring-1 ring-rose-400/30' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-widest text-rose-400 flex items-center gap-2">
            <FaTimesCircle /> Common Pitfall {slide.index} of {slide.total}
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold border border-slate-700">
            Exam Trap
          </span>
        </div>
        <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight">
          Frequently Penalized Mistake
        </h2>
        <p className="text-sm md:text-base text-slate-300">
          Pay close attention to this high-frequency error commonly penalized in Cambridge examinations.
        </p>
      </motion.div>

      {/* Red vs Green Visual Comparison Cards (Step 1 & Step 2) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {revealedStep >= 1 && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35 }}
            className={`p-6 md:p-8 rounded-3xl bg-rose-950/25 border-2 shadow-xl space-y-4 transition-all ${
              activeStep === 1
                ? 'border-rose-400 shadow-[0_0_28px_rgba(244,63,94,0.28)]'
                : 'border-rose-500/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-400 font-extrabold text-sm uppercase tracking-wider">
                <FaTimesCircle className="text-base" />
                <span>Incorrect Sentence</span>
              </div>
              <button
                type="button"
                onClick={() => onPlayStep(1)}
                title="Listen to incorrect example"
                className="p-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/40 text-xs transition-all cursor-pointer"
              >
                <FaVolumeUp />
              </button>
            </div>

            <div className="text-xl md:text-2xl font-bold text-rose-200 line-through decoration-rose-500/80 decoration-3 leading-relaxed">
              "{slide.data.mistake}"
            </div>

            <div className="text-xs font-bold text-rose-400 uppercase tracking-widest pt-2">
              Avoid this pattern in your writing & speaking
            </div>
          </motion.div>
        )}

        {revealedStep >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35 }}
            className={`p-6 md:p-8 rounded-3xl bg-emerald-950/25 border-2 shadow-xl space-y-4 transition-all ${
              activeStep === 2
                ? 'border-emerald-400 shadow-[0_0_28px_rgba(16,185,129,0.28)]'
                : 'border-emerald-500/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-sm uppercase tracking-wider">
                <FaCheckCircle className="text-base" />
                <span>Official Correction</span>
              </div>
              <button
                type="button"
                onClick={() => onPlayStep(2)}
                title="Listen to correct sentence"
                className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40 text-xs transition-all cursor-pointer"
              >
                <FaVolumeUp />
              </button>
            </div>

            <div className="text-xl md:text-2xl font-extrabold text-emerald-300 leading-relaxed">
              "{slide.data.correction}"
            </div>

            <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest pt-2">
              Standard English grammar rule
            </div>
          </motion.div>
        )}
      </div>

      {/* Explanation Card (Step 3) */}
      {revealedStep >= 3 && slide.data.why && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className={`p-5 md:p-6 rounded-2xl bg-slate-950 border space-y-2 shadow-lg transition-all ${
            activeStep === 3
              ? 'border-[#00c3ff] shadow-[0_0_24px_rgba(0,195,255,0.2)]'
              : 'border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#00c3ff] flex items-center gap-2">
              <FaInfoCircle /> Why this error occurs and the rule to remember:
            </h4>
            <button
              type="button"
              onClick={() => onPlayStep(3)}
              title="Listen to explanation"
              className="p-2 rounded-xl bg-[#00c3ff]/15 text-[#00c3ff] hover:bg-[#00c3ff]/25 border border-[#00c3ff]/30 text-xs transition-all cursor-pointer"
            >
              <FaVolumeUp />
            </button>
          </div>
          <p className="text-sm md:text-base text-slate-200 leading-relaxed">
            {slide.data.why}
          </p>
        </motion.div>
      )}
    </div>
  );
}
