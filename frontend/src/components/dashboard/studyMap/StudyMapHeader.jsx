import { motion } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import { FaCompass, FaExpand, FaCompress } from 'react-icons/fa';

export default function StudyMapHeader({
  onBack,
  currentSlide,
  totalSlides,
  isFullscreen,
  onToggleFullscreen,
  progressPercent
}) {
  return (
    <>
      <header className="relative z-20 flex items-center justify-between px-4 md:px-10 py-4 border-b border-[#00c3ff]/20 bg-[#071320]/80 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs cursor-pointer"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Dashboard
          </button>
          <div className="h-4 w-px bg-slate-800 hidden sm:block" />
          <div className="flex items-center gap-2">
            <FaCompass className="text-[#00c3ff] text-sm" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-white hidden sm:inline">
              MyLex Guide &amp; Study Plan
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
            Slide <span className="text-[#00c3ff]">{currentSlide + 1}</span> / {totalSlides}
          </div>

          <button
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all text-xs cursor-pointer"
          >
            {isFullscreen ? <FaCompress /> : <FaExpand />}
          </button>
        </div>
      </header>

      <div className="w-full bg-slate-900 h-1 relative z-20 overflow-hidden">
        <motion.div
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.3 }}
          className="h-full bg-gradient-to-r from-[#00c3ff] to-cyan-400"
        />
      </div>
    </>
  );
}
