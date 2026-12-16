import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaLayerGroup } from 'react-icons/fa';

function getSlideMeta(slide, index) {
  switch (slide.type) {
    case 'intro':
      return { typeLabel: 'Overview', label: 'Introduction' };
    case 'concept_map':
      return { typeLabel: `Concept ${slide.conceptIndex}`, label: `Map: ${slide.concept}` };
    case 'rule':
      return { typeLabel: 'Rule', label: slide.data.word };
    case 'mistake':
      return { typeLabel: 'Exam Trap', label: `Trap ${slide.index}` };
    case 'completion':
      return { typeLabel: 'Finish', label: 'Summary' };
    default:
      return { typeLabel: slide.type, label: `Slide ${index + 1}` };
  }
}

export default function SlideIndexDrawer({ isOpen, slides, currentSlide, onJumpToSlide, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl space-y-3 z-30"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#00c3ff] flex items-center gap-2">
              <FaLayerGroup /> Quick Navigation
            </span>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white text-xs font-bold"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto pt-1">
            {slides.map((s, sIdx) => {
              const isActive = sIdx === currentSlide;
              const { typeLabel, label } = getSlideMeta(s, sIdx);

              return (
                <button
                  key={sIdx}
                  onClick={() => onJumpToSlide(sIdx)}
                  className={`p-2.5 rounded-xl text-left text-xs transition-all border ${
                    isActive
                      ? s.type === 'mistake'
                        ? 'bg-rose-950/40 border-rose-500 text-white font-bold'
                        : 'bg-[#00c3ff]/20 border-[#00c3ff] text-white font-bold'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    {sIdx + 1} · {typeLabel}
                  </div>
                  <div className="truncate font-medium">{label}</div>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
