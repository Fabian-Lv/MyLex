export default function ListsEmptyState() {
  return (
    <div className="text-center py-20 bg-[#0e0c1d]/40 backdrop-blur-sm rounded-[20px] border-2 border-[#00c3ff]/20 border-dashed">
      <div className="w-20 h-20 mx-auto bg-[#00c3ff]/10 rounded-full flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(0,195,255,0.2)]">
        <svg className="w-10 h-10 text-[#00c3ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      </div>
      <h3 className="text-2xl text-[#00c3ff] font-bold mb-3 drop-shadow-[0_0_5px_rgba(0,195,255,0.5)]">
        No lists yet
      </h3>
      <p className="text-[#a0a0a0] max-w-md mx-auto">
        Create your first vocabulary list to start organizing the words you want to learn.
      </p>
    </div>
  );
}
