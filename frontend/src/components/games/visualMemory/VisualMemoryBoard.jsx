import { motion } from 'framer-motion';
import { GrLinkNext } from 'react-icons/gr';

export default function VisualMemoryBoard({
  currentWord,
  choices,
  gameStatus,
  onSelectChoice,
  onNextLevel
}) {
  return (
    <>
      <h2 className="text-lg md:text-2xl font-bold text-center text-white/80">
        What does this represent?
      </h2>

      <div className="relative w-full max-w-lg h-[25vh] min-h-[150px] md:h-[350px] bg-[#0e0c1d]/60 backdrop-blur-md border border-[#ffffff10] rounded-[20px] md:rounded-[30px] p-2 md:p-6 shadow-2xl flex items-center justify-center overflow-hidden group">
        <img
          src={currentWord.image}
          alt="Game visual"
          className="max-h-full max-w-full object-contain rounded-xl md:rounded-2xl transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071320] to-transparent opacity-30 pointer-events-none"></div>
      </div>

      <div className={`grid grid-cols-2 gap-2 md:gap-4 w-full max-w-2xl ${gameStatus !== 'playing' ? 'pointer-events-none' : ''}`}>
        {choices.map((choice, i) => {
          let statusColor = 'bg-[#0e0c1d]/60 border-[#ffffff10] text-[#a0a0a0] hover:border-[#00c3ff] hover:text-white';
          if (gameStatus !== 'playing') {
            statusColor =
              choice.id === currentWord.id
                ? 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff] shadow-[0_0_15px_rgba(0,195,255,0.3)]'
                : 'bg-white/10 border-white/50 text-white opacity-50';
          }

          return (
            <motion.button
              key={choice.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => onSelectChoice(choice)}
              className={`px-2 py-3 md:px-8 md:py-5 rounded-xl md:rounded-2xl border font-bold text-xs md:text-lg transition-all shadow-lg active:scale-95 flex items-center justify-center text-center leading-tight ${statusColor}`}
            >
              {choice.name}
            </motion.button>
          );
        })}
      </div>

      {gameStatus !== 'playing' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-2 md:gap-4 mt-2 md:mt-4"
        >
          <p
            className={`text-xl md:text-2xl font-extrabold uppercase tracking-widest ${
              gameStatus === 'won'
                ? 'text-[#00c3ff] drop-shadow-[0_0_10px_rgba(0,195,255,0.5)]'
                : 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]'
            }`}
          >
            {gameStatus === 'won' ? 'Brilliant!' : 'Not Quite!'}
          </p>
          <p className="text-[#a0a0a0] text-sm md:text-base mb-1 font-medium">
            The correct word was: <span className="text-white font-bold">{currentWord.name}</span>
          </p>
          <button
            onClick={onNextLevel}
            className="flex items-center gap-2 md:gap-3 px-6 md:px-10 py-3 md:py-4 bg-[#00c3ff] text-black font-extrabold rounded-full hover:bg-white hover:shadow-[0_0_25px_rgba(255,255,255,0.4)] transition-all uppercase tracking-widest text-xs md:text-sm"
          >
            <GrLinkNext className="text-black" /> Next Challenge
          </button>
        </motion.div>
      )}
    </>
  );
}
