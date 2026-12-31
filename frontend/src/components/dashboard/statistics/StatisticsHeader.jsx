import { GrPrevious } from 'react-icons/gr';

export default function StatisticsHeader({ onBack }) {
  return (
    <header className="relative z-10 flex items-center justify-between px-4 md:px-12 pt-8 pb-6 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80">
      <button
        onClick={onBack}
        className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-xs"
      >
        <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
        <span className="hidden sm:inline">Dashboard</span>
      </button>
      <h1 className="text-lg sm:text-2xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] text-center flex-1 sm:flex-none">
        Performance <span className="text-[#00c3ff]">Analytics</span>
      </h1>
      <div className="w-8 sm:w-24 hidden sm:block" />
    </header>
  );
}
