import { motion, AnimatePresence } from 'framer-motion';
import { FaLayerGroup } from 'react-icons/fa';

export default function StudyMapSlideStage({ slide, onNavigate }) {
  const SlideComponent = slide.Component;

  return (
    <main className="w-full max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 flex-1 flex flex-col justify-center relative z-10">
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="p-6 md:p-10 rounded-[32px] bg-[#0e0c1d]/80 backdrop-blur-xl border border-[#00c3ff]/30 shadow-[0_0_40px_rgba(0,195,255,0.08)] flex flex-col justify-between min-h-[460px] md:min-h-[520px]"
        >
          <div className="border-b border-slate-800/80 pb-5 mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] text-[10px] md:text-xs font-black uppercase tracking-wider mb-2">
              <FaLayerGroup />
              <span>{slide.category}</span>
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              {slide.title}
            </h2>
            <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
              {slide.subtitle}
            </p>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <SlideComponent onNavigate={onNavigate} />
          </div>
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
