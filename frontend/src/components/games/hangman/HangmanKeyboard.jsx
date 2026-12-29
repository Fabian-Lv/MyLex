export default function HangmanKeyboard({ alphabet, disabled, onSelectLetter }) {
  return (
    <div className="flex flex-wrap gap-2 justify-center max-w-lg">
      {alphabet.map((letter, i) => (
        <button
          key={i}
          onClick={() => onSelectLetter(letter)}
          disabled={disabled}
          className="w-10 h-10 bg-[#0e0c1d]/80 border border-[#00c3ff]/30 text-white font-bold rounded-lg hover:bg-[#00c3ff]/20 hover:border-[#00c3ff] hover:text-[#00c3ff] hover:shadow-[0_0_10px_rgba(0,195,255,0.3)] transition-all text-sm disabled:opacity-30"
        >
          {letter}
        </button>
      ))}
    </div>
  );
}
