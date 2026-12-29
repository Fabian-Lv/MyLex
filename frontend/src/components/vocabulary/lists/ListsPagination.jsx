export default function ListsPagination({ currentPage, totalPages, onPrev, onNext }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center items-center gap-4 mt-12">
      <button
        onClick={onPrev}
        disabled={currentPage === 1}
        className="p-3 rounded-full bg-[#0e0c1d]/60 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:border-[#00c3ff] hover:shadow-[0_0_10px_rgba(0,195,255,0.3)] disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <span className="text-[#a0a0a0] font-bold tracking-wider text-sm uppercase">
        Page <span className="text-[#00c3ff] mx-1 text-base">{currentPage}</span> of {totalPages}
      </span>

      <button
        onClick={onNext}
        disabled={currentPage === totalPages}
        className="p-3 rounded-full bg-[#0e0c1d]/60 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:border-[#00c3ff] hover:shadow-[0_0_10px_rgba(0,195,255,0.3)] disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
