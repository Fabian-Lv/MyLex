import { GrLinkNext } from 'react-icons/gr';

export default function HangmanResultBanner({ isWon, isLost, wordName, onNext }) {
  if (!isWon && !isLost) return null;

  return (
    <div
      className={`border rounded-[20px] p-6 text-center flex flex-col items-center gap-4 w-full max-w-sm ${
        isWon
          ? 'bg-[#00c3ff]/10 border-[#00c3ff]/50'
          : 'bg-white/10 border-white/50'
      }`}
    >
      <p className={`text-3xl font-extrabold ${isWon ? 'text-[#00c3ff]' : 'text-white'}`}>
        {isWon ? 'You Found It!' : 'You Lost'}
      </p>
      <p className="text-[#a0a0a0] mb-4">
        {isWon ? (
          'You successfully guessed the word.'
        ) : (
          <>
            The word was: <span className="text-white font-bold">{wordName}</span>
          </>
        )}
      </p>
      <button
        onClick={onNext}
        className={`flex items-center gap-2 px-6 py-3 border font-bold uppercase tracking-wider rounded-full transition-all ${
          isWon
            ? 'bg-[#00c3ff]/20 border-[#00c3ff]/50 text-[#00c3ff] hover:bg-[#00c3ff]/30'
            : 'bg-white/20 border-white/50 text-white hover:bg-white/30'
        }`}
      >
        <GrLinkNext /> Next Word
      </button>
    </div>
  );
}
