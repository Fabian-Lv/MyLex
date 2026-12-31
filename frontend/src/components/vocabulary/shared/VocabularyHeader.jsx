import { GrPrevious } from 'react-icons/gr';

export default function VocabularyHeader({
  onBack,
  backLabel = 'Dashboard',
  title,
  rightContent
}) {
  return (
    <header className="relative z-20 flex items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
      <div className="flex w-full md:w-auto justify-between items-center">
        <button
          onClick={onBack}
          className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
        >
          <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
          <span>{backLabel}</span>
        </button>
      </div>

      <h1 className="text-xl md:text-2xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] flex items-center gap-2 text-center">
        {title}
      </h1>

      {rightContent || <div className="w-24 hidden md:block" />}
    </header>
  );
}
