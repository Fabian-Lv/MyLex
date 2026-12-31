import { GrPrevious } from 'react-icons/gr';

export default function GameHeader({
  title,
  showGame,
  onBack,
  rightContent,
  mobileRightContent
}) {
  return (
    <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-6 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
      <div className="flex w-full md:w-auto justify-between items-center gap-4">
        <div className="flex flex-col gap-1">
          <button
            onClick={onBack}
            className="group flex w-max items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Dashboard
          </button>
          {showGame && (
            <span className="text-[9px] text-[#00c3ff]/70 italic leading-tight">
              *Click here to save your progress (expires in 24h)
            </span>
          )}
        </div>

        {showGame && mobileRightContent}
      </div>

      <h1 className="text-xl md:text-2xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] text-center">
        {title}
      </h1>

      {showGame ? rightContent : <div className="w-24 hidden md:block" />}
    </header>
  );
}
