function HideWordExample({ example, wordName, past, gerund, participle }) {
  let hidden = example;
  const replacements = [
    { word: participle, label: '(Participle)' },
    { word: past, label: '(Past)' },
    { word: gerund, label: '(ing)' },
    { word: wordName, label: '' }
  ];

  replacements.forEach(({ word, label }) => {
    if (word) {
      const regex = new RegExp(word, 'gi');
      hidden = hidden.replace(regex, `______ ${label}`);
    }
  });

  return hidden.includes('______') ? (
    <li className="before:content-['•'] before:mr-2 before:text-[#00c3ff]">{hidden}</li>
  ) : null;
}

export default function HangmanMeaningCard({ currentWord, showMeaning, onToggleMeaning, isLost }) {
  return (
    <div className={`bg-[#0e0c1d]/60 backdrop-blur-[10px] border border-[#00c3ff]/20 rounded-[20px] p-6 shadow-[0_5px_15px_rgba(0,0,0,0.3)] ${isLost ? 'opacity-40 pointer-events-none' : ''}`}>
      <div
        className="flex justify-between items-center cursor-pointer group"
        onClick={onToggleMeaning}
      >
        <p className="text-xs text-[#00c3ff] uppercase font-bold tracking-widest">Meaning &amp; Examples</p>
        <button className="text-[#a0a0a0] text-[10px] font-bold uppercase tracking-widest group-hover:text-white transition-colors bg-white/5 border border-white/10 px-2 py-1 rounded-md">
          {showMeaning ? 'Hide' : 'Show'}
        </button>
      </div>

      {showMeaning && (
        <div className="overflow-y-auto max-h-60 mt-4 pr-2 custom-scrollbar border-t border-[#00c3ff]/10 pt-4">
          <p className="text-[#a0a0a0] text-sm leading-relaxed mb-4">{currentWord.meaning}</p>
          {currentWord.examples?.length > 0 && (
            <>
              <p className="text-[10px] text-[#00c3ff]/70 uppercase font-bold tracking-widest mb-2">Examples</p>
              <ul className="text-[#a0a0a0] text-sm italic space-y-2">
                {currentWord.examples.map((ex, i) => (
                  <HideWordExample
                    key={i}
                    example={ex}
                    wordName={currentWord.name}
                    past={currentWord.past}
                    gerund={currentWord.gerund}
                    participle={currentWord.participle}
                  />
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
