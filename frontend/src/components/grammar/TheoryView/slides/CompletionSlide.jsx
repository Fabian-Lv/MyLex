import React from 'react';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaRedo, FaArrowRight } from 'react-icons/fa';

export default function CompletionSlide({
  slide,
  onRestart,
  onContinueToExercises,
  activeStep = null
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8 my-auto text-center max-w-2xl mx-auto"
    >
      <div
        className={`w-20 h-20 rounded-3xl bg-[#00c3ff]/15 border flex items-center justify-center text-3xl text-[#00c3ff] mx-auto shadow-2xl transition-all ${
          activeStep === 0
            ? 'border-[#00c3ff] shadow-[0_0_30px_rgba(0,195,255,0.35)]'
            : 'border-[#00c3ff]/40'
        }`}
      >
        <FaCheckCircle />
      </div>

      <div className="space-y-3">
        <h2 className="text-3xl md:text-4xl font-black text-white">
          Theory Presentation Completed
        </h2>
        <p className="text-base text-slate-300 leading-relaxed">
          You have reviewed all {slide.conceptsCount} concepts ({slide.rulesCount} rules) and analyzed the {slide.mistakesCount} common examination traps for <strong className="text-white">{slide.title}</strong>.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex justify-around text-center">
        <div>
          <span className="text-2xl font-black text-[#00c3ff]">{slide.conceptsCount}</span>
          <p className="text-xs font-bold uppercase text-slate-400">Concepts</p>
        </div>
        <div className="border-r border-slate-800" />
        <div>
          <span className="text-2xl font-black text-white">{slide.rulesCount}</span>
          <p className="text-xs font-bold uppercase text-slate-400">Rules</p>
        </div>
        <div className="border-r border-slate-800" />
        <div>
          <span className="text-2xl font-black text-rose-400">{slide.mistakesCount}</span>
          <p className="text-xs font-bold uppercase text-slate-400">Exam Traps</p>
        </div>
      </div>

      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          onClick={onRestart}
          className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <FaRedo />
          <span>Review from Beginning</span>
        </button>

        <button
          onClick={onContinueToExercises}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_25px_rgba(0,195,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Proceed to Study Exercises</span>
          <FaArrowRight />
        </button>
      </div>
    </motion.div>
  );
}
