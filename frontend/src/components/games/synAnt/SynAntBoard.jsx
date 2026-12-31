import { motion } from 'framer-motion';
import { GrLinkNext } from 'react-icons/gr';

export default function SynAntBoard({
  synOrAnt,
  targetRelation,
  choices,
  currentWord,
  gameStatus,
  onSelectChoice,
  onNextLevel
}) {
  return (
    <>
      <div className="text-center space-y-2">
        <h2 className="text-[#a0a0a0] uppercase tracking-[2px] md:tracking-[4px] font-bold text-xs md:text-sm">
          Find the{' '}
          <span className={synOrAnt === 'Syn' ? 'text-[#00c3ff]' : 'text-blue-500'}>
            {synOrAnt === 'Syn' ? 'Synonym' : 'Antonym'}
          </span>{' '}
          of:
        </h2>
        <h3 className="text-3xl md:text-5xl font-black text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
          &quot;{targetRelation}&quot;
        </h3>
      </div>

      <div className="bg-[#0e0c1d]/40 backdrop-blur-md border border-[#ffffff05] rounded-[20px] md:rounded-[40px] p-4 md:p-10 w-full max-w-2xl shadow-2xl">
        <div className={`grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5 ${gameStatus !== 'playing' ? 'pointer-events-none' : ''}`}>
          {choices.map((choice, i) => {
            let statusColor =
              'bg-[#071320] border-[#ffffff10] text-[#a0a0a0] hover:border-[#00c3ff] hover:text-[#00c3ff] hover:bg-[#00c3ff]/5';

            if (gameStatus !== 'playing') {
              statusColor =
                choice.id === currentWord.id
                  ? 'bg-[#00c3ff]/10 border-[#00c3ff] text-[#00c3ff] shadow-[0_0_20px_rgba(0,195,255,0.2)]'
                  : 'bg-white/5 border-white/20 text-white/40';
            }

            return (
              <motion.button
                key={choice.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => onSelectChoice(choice)}
                className={`px-4 py-4 md:px-8 md:py-6 rounded-2xl md:rounded-3xl border font-bold text-base md:text-xl transition-all shadow-lg active:scale-95 ${statusColor}`}
              >
                {choice.name}
              </motion.button>
            );
          })}
        </div>
      </div>

      {gameStatus !== 'playing' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-3 md:gap-5 text-center mt-2"
        >
          <div
            className={`px-6 py-2 md:px-8 md:py-3 rounded-full text-xs md:text-sm font-black uppercase tracking-[2px] md:tracking-[4px] ${
              gameStatus === 'won' ? 'bg-[#00c3ff]/20 text-[#00c3ff]' : 'bg-white/20 text-white'
            }`}
          >
            {gameStatus === 'won' ? 'Correct!' : 'Incorrect'}
          </div>
          <p className="text-sm md:text-xl">
            The {synOrAnt === 'Syn' ? 'synonym' : 'antonym'} of{' '}
            <span className="text-white font-bold">&quot;{targetRelation}&quot;</span> is{' '}
            <span className="text-[#00c3ff] font-bold">&quot;{currentWord.name}&quot;</span>
          </p>
          <button
            onClick={onNextLevel}
            className="flex items-center gap-2 md:gap-4 px-8 py-3 md:px-12 md:py-5 bg-white text-black font-black rounded-full hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] transition-all uppercase tracking-widest text-xs md:text-sm group"
          >
            Continue <GrLinkNext className="group-hover:translate-x-2 transition-transform" />
          </button>
        </motion.div>
      )}
    </>
  );
}
