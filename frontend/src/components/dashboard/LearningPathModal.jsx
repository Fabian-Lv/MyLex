import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight, FaCompass, FaTimes } from 'react-icons/fa';

const steps = [
  {
    id: 'theory',
    path: '/app/grammar/roadmap',
    badge: 'Step 01',
    badgeClass: 'bg-[#00c3ff]/10 text-[#00c3ff] border-[#00c3ff]/30',
    title: 'Interactive Theory',
    titleHover: 'group-hover:text-[#00c3ff]',
    description: '11 pillars from A1 to C2 with step-by-step slides, clear rules, examples, and common mistakes.',
    action: 'View Theory',
    actionClass: 'text-[#00c3ff]',
    cardHover: 'hover:border-[#00c3ff] hover:shadow-[0_0_20px_rgba(0,195,255,0.15)]'
  },
  {
    id: 'practice',
    path: '/app/grammar',
    badge: 'Step 02',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    title: 'Exercises & Practice',
    titleHover: 'group-hover:text-emerald-400',
    description: 'Guided sessions with instant feedback, common grammar traps, and one-by-one questions.',
    action: 'Start Exercises',
    actionClass: 'text-emerald-400',
    cardHover: 'hover:border-emerald-500/80 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]'
  },
  {
    id: 'exam',
    path: '/app/exam',
    badge: 'Step 03',
    badgeClass: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    title: 'Cambridge FCE Exam',
    titleHover: 'group-hover:text-cyan-300',
    description: 'B2 First practice simulations: Reading (Parts 1-7), structured Writing assessment, and AI Speaking.',
    action: 'Go to Exam',
    actionClass: 'text-cyan-300',
    cardHover: 'hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(0,195,255,0.2)]'
  }
];

export default function LearningPathModal({ open, onClose, navigate }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl p-6 md:p-8 rounded-[28px] bg-gradient-to-br from-[#0e0c1d] via-[#07192b] to-[#0e0c1d] border border-[#00c3ff]/40 relative overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-white">
                  Your Learning Path in MyLex
                </h2>
                <p className="text-xs md:text-sm text-slate-300 mt-1">
                  Follow these 3 essential steps: master the theory, train with adaptive exercises, and certify your level in the official exam.
                </p>
              </div>

              <div className="flex items-center gap-2 self-end md:self-start">
                <button
                  onClick={() => { onClose(); navigate('/app/map'); }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,195,255,0.3)] transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <FaCompass />
                  <span>View Study Map & Plan</span>
                </button>
                <button
                  onClick={onClose}
                  className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Close"
                >
                  <FaTimes />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {steps.map((step) => (
                <div
                  key={step.id}
                  onClick={() => { onClose(); navigate(step.path); }}
                  className={`group p-5 rounded-2xl bg-slate-900/90 border border-slate-800 transition-all cursor-pointer flex flex-col justify-between ${step.cardHover}`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${step.badgeClass}`}>
                        {step.badge}
                      </span>
                    </div>
                    <h3 className={`text-lg font-bold text-white transition-colors ${step.titleHover}`}>
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                  <div className={`pt-4 flex items-center gap-1.5 text-xs font-bold group-hover:translate-x-1 transition-transform ${step.actionClass}`}>
                    <span>{step.action}</span>
                    <FaArrowRight className="text-[10px]" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
