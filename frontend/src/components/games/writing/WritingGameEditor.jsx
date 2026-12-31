import { GrLinkNext } from 'react-icons/gr';

export default function WritingGameEditor({
  currentWords,
  text,
  onChangeText,
  aiLoading,
  aiFeedback,
  onSkip,
  onCheck,
  onNextLevel
}) {
  const canContinue = Boolean(aiFeedback && aiFeedback.words_used_correctly);

  return (
    <div className="bg-[#0e0c1d]/40 backdrop-blur-md border border-[#ffffff05] rounded-[20px] md:rounded-[30px] p-4 md:p-8 shadow-2xl">
      <h2 className="text-[#a0a0a0] uppercase tracking-[2px] font-bold text-xs md:text-sm text-center mb-4 md:mb-6">
        Write sentences using these words:
      </h2>

      <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-4 md:mb-8">
        {currentWords.map((word, i) => (
          <span
            key={i}
            className="px-4 md:px-6 py-2 md:py-3 bg-[#00c3ff]/10 text-[#00c3ff] border border-[#00c3ff]/30 rounded-lg md:rounded-xl font-bold text-sm md:text-lg shadow-[0_0_15px_rgba(0,195,255,0.2)]"
          >
            {word.name}
          </span>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => onChangeText(e.target.value)}
        placeholder="Start typing your sentences here..."
        className="w-full bg-[#071320]/80 border border-[#00c3ff]/30 rounded-[15px] md:rounded-[20px] p-4 md:p-6 text-white text-base md:text-lg focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all min-h-[100px] md:min-h-[150px] resize-y"
      />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 md:gap-4 mt-4 md:mt-6">
        <button
          onClick={onSkip}
          disabled={aiLoading}
          className="w-full sm:w-auto flex items-center justify-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 bg-[#071320] border border-gray-600 text-gray-400 hover:text-white hover:border-gray-400 rounded-full font-bold uppercase tracking-widest transition-all disabled:opacity-50 text-xs md:text-sm"
        >
          Skip
        </button>

        <button
          onClick={onCheck}
          disabled={aiLoading || !text.trim()}
          className="w-full sm:w-auto flex items-center justify-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 bg-[#071320] border border-[#00c3ff]/50 text-[#00c3ff] hover:bg-[#00c3ff]/10 rounded-full font-bold uppercase tracking-widest transition-all disabled:opacity-50 text-xs md:text-sm"
        >
          {aiLoading ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#00c3ff] border-t-transparent" />
              AI Thinking...
            </>
          ) : (
            <>Check Grammar</>
          )}
        </button>

        <button
          onClick={onNextLevel}
          disabled={!canContinue}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 font-black rounded-full transition-all uppercase tracking-widest text-xs md:text-sm group ${
            !canContinue
              ? 'bg-gray-600 text-gray-400 opacity-50 cursor-not-allowed'
              : 'bg-white text-black hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] active:scale-95'
          }`}
        >
          Continue <GrLinkNext className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}
