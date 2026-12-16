import React from 'react';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

export default function SlideNavigationBar({
  slides,
  currentSlide,
  totalSlides,
  onPrev,
  onNext,
  onJumpToSlide
}) {
  const isLastSlide = currentSlide === totalSlides - 1;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-800/80 mt-6 z-10">
      <button
        disabled={currentSlide === 0}
        onClick={onPrev}
        className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 border border-slate-700"
      >
        <FaArrowLeft />
        <span>Previous Slide</span>
        <span className="text-[10px] text-slate-400 hidden md:inline">[Left]</span>
      </button>

      {/* Dots Indicator */}
      <div className="flex items-center gap-1.5 flex-wrap justify-center max-w-md">
        {slides.map((s, idx) => {
          const isActive = idx === currentSlide;
          let dotColor = 'bg-slate-700 hover:bg-slate-500';
          if (isActive) {
            dotColor = s.type === 'mistake' ? 'bg-rose-500 w-6' : 'bg-[#00c3ff] w-6';
          } else if (idx < currentSlide) {
            dotColor = 'bg-slate-500';
          }

          return (
            <button
              key={idx}
              onClick={() => onJumpToSlide(idx)}
              title={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                isActive ? dotColor : 'w-2 ' + dotColor
              }`}
            />
          );
        })}
      </div>

      <button
        onClick={onNext}
        className={`w-full sm:w-auto px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
          isLastSlide
            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 hover:brightness-110'
            : 'bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.3)]'
        }`}
      >
        <span>{isLastSlide ? 'Start Exercises' : 'Next Slide'}</span>
        <FaArrowRight />
        <span className="text-[10px] text-slate-900 hidden md:inline">[Right]</span>
      </button>
    </div>
  );
}
