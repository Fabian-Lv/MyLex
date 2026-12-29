import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

export default function StudyMapFooter({
  slides,
  currentSlide,
  onSelectSlide,
  onPrev,
  onNext
}) {
  return (
    <footer className="relative z-20 w-full max-w-6xl mx-auto px-4 md:px-8 pt-2 pb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1 custom-scrollbar">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => onSelectSlide(idx)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === currentSlide
                ? 'w-8 bg-[#00c3ff]'
                : 'w-2 bg-slate-800 hover:bg-slate-700'
            }`}
            title={`Go to: ${s.title}`}
          />
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          disabled={currentSlide === 0}
          onClick={onPrev}
          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 disabled:opacity-40 disabled:cursor-not-allowed font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
        >
          <FaArrowLeft className="text-xs" />
          <span>Previous</span>
        </button>

        <button
          disabled={currentSlide === slides.length - 1}
          onClick={onNext}
          className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>Next</span>
          <FaArrowRight className="text-xs" />
        </button>
      </div>
    </footer>
  );
}
