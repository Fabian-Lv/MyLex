import { FaArrowRight } from 'react-icons/fa';

const PAPERS = [
  {
    paper: 'Paper 01',
    title: 'Reading & Use of English',
    description: 'All 7 parts: Multiple-choice cloze, Open cloze, Word formation, Key word transformations, Multiple choice, Gapped text, and Multiple matching.'
  },
  {
    paper: 'Paper 02',
    title: 'Writing Paper',
    description: 'Mandatory essays (Part 1) and articles or reviews (Part 2), with strict 140-190 word tracking and structured evaluation.'
  },
  {
    paper: 'Paper 03',
    title: 'Speaking Test',
    description: 'Individual interview, photo comparison with phonetic coaching, and collaborative conversational simulation.'
  }
];

export default function ExamSlide({ onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PAPERS.map((item) => (
          <div key={item.paper} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">{item.paper}</span>
            <h4 className="text-base font-bold text-white">{item.title}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>

      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-[#07192b] border border-cyan-500/30 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h5 className="text-sm font-bold text-white">Simulate real exam conditions</h5>
          <p className="text-xs text-slate-300">Measure your score and adapt to official Cambridge B2 First timing.</p>
        </div>
        <button
          onClick={() => onNavigate('/app/exam')}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer hover:brightness-110"
        >
          <span>Open Exam Hub</span>
          <FaArrowRight />
        </button>
      </div>
    </div>
  );
}
