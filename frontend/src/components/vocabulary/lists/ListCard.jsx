export default function ListCard({ list, onOpen }) {
  return (
    <div
      onClick={() => onOpen(list.id)}
      className="group bg-[#0e0c1d]/60 backdrop-blur-[10px] border border-[#00c3ff]/20 rounded-[20px] w-full max-w-[320px] md:max-w-none lg:max-w-[320px] p-6 flex flex-col justify-between min-h-[200px] cursor-pointer shadow-[0_5px_15px_rgba(0,0,0,0.3)] transition-all duration-[400ms] ease-[cubic-bezier(0.175,0.885,0.32,1.275)] hover:-translate-y-2.5 hover:bg-[#0e0c1d]/80 hover:border-[#00c3ff] hover:shadow-[0_10px_25px_rgba(0,195,255,0.3)]"
    >
      <div>
        <div className="w-12 h-12 rounded-full bg-[#00c3ff]/10 flex items-center justify-center mb-4 group-hover:bg-[#00c3ff]/20 transition-colors">
          <svg className="w-6 h-6 text-[#00c3ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
        </div>

        <h3 className="text-xl font-bold text-white group-hover:text-[#00c3ff] transition-colors line-clamp-2">
          {list.name}
        </h3>
      </div>

      <div className="flex justify-between items-center mt-6 pt-4 border-t border-[#00c3ff]/20">
        <span className="text-xs font-bold uppercase tracking-widest text-[#00c3ff]/70">View words</span>
        <svg className="w-5 h-5 text-[#a0a0a0] group-hover:text-[#00c3ff] transition-colors transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </div>
  );
}
