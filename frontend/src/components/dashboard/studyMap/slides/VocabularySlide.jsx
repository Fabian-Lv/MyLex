import { FaListUl } from 'react-icons/fa';

const VOCAB_MODES = [
  {
    eyebrow: 'Your Lists',
    title: 'Topic Organization',
    description: 'Create collections by topic or difficulty and track your word count in real time.'
  },
  {
    eyebrow: 'Visual Memory',
    title: 'Image Association',
    description: 'Associate concepts with high-quality images for stronger cognitive retention.'
  },
  {
    eyebrow: 'Flashcards',
    title: 'Spaced Repetition',
    description: 'Fast randomized repetition flashcards to lock words into long-term memory.'
  },
  {
    eyebrow: 'Synonyms & Hangman',
    title: 'Lexical Range',
    description: 'Interactive challenges to train spelling and vocabulary richness.'
  }
];

export default function VocabularySlide({ onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {VOCAB_MODES.map((item) => (
          <div key={item.title} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-[#00c3ff]">{item.eyebrow}</div>
            <h5 className="text-sm font-bold text-white">{item.title}</h5>
            <p className="text-xs text-slate-400">{item.description}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => onNavigate('/app/lists')}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 border border-slate-700 cursor-pointer"
        >
          <FaListUl className="text-[#00c3ff]" />
          <span>View My Lists</span>
        </button>
        <button
          onClick={() => onNavigate('/app/create-word')}
          className="px-5 py-2.5 rounded-xl bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] font-bold text-xs uppercase tracking-wider transition-all border border-[#00c3ff]/40 cursor-pointer"
        >
          <span>Add Vocabulary</span>
        </button>
      </div>
    </div>
  );
}
