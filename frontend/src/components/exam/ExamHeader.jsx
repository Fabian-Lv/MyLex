import React from 'react';
import { GrPrevious } from 'react-icons/gr';

export default function ExamHeader({ title, onBack, backLabel = 'Exam Menu', children }) {
  return (
    <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
      <div className="flex w-full md:w-auto justify-between items-center">
        <button
          onClick={onBack}
          className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
        >
          <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
          {backLabel}
        </button>
      </div>

      <div className="flex items-center gap-3">
        <h1 className="text-lg md:text-xl font-extrabold text-white flex items-center gap-2">
          {title}
        </h1>
      </div>

      {children}
    </header>
  );
}
