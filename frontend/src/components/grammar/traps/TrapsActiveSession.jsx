import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle, FaTimes, FaArrowRight } from 'react-icons/fa';

export default function TrapsActiveSession({
  currentTrap,
  currentIndex,
  totalTraps,
  currentOptions,
  selectedOption,
  hasAnswered,
  difficultyBadge,
  onSelectOption,
  onNextTrap
}) {
  const badge = difficultyBadge(currentTrap.level);
  const isSelectedRight =
    selectedOption?.trim().toLowerCase() === currentTrap.correct_answer.trim().toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff] px-3 py-1 rounded-full bg-[#00c3ff]/10 border border-[#00c3ff]/30">
            Trap {currentIndex + 1} of {totalTraps}
          </span>
          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${badge.color}`}>
            {badge.label}
          </span>
        </div>

        <span className="text-xs text-slate-400 font-mono">
          Category: {currentTrap.category.replace('_', ' ')}
        </span>
      </div>

      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
        <motion.div
          animate={{ width: `${((currentIndex + 1) / totalTraps) * 100}%` }}
          className="bg-gradient-to-r from-[#00c3ff] to-cyan-400 h-full"
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentTrap.id}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          className="p-6 md:p-10 rounded-[28px] bg-[#0e0c1d]/90 border border-slate-800 shadow-2xl space-y-6"
        >
          <div className="space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Linguistic Challenge / Common Trap:
            </div>
            <h3 className="text-xl md:text-2xl font-black text-white">{currentTrap.trap_prompt}</h3>
            <p className="text-xs text-slate-300">
              Select the correct option and avoid the common interference mistake.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {currentOptions.map((opt, oIdx) => {
              const isChosen = selectedOption === opt;
              const isRightAnswer =
                opt.trim().toLowerCase() === currentTrap.correct_answer.trim().toLowerCase();

              let optionStyle =
                'bg-slate-900/90 border-slate-700/80 text-white hover:border-[#00c3ff] hover:bg-slate-850';

              if (hasAnswered) {
                if (isRightAnswer) {
                  optionStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-300 font-bold';
                } else if (isChosen) {
                  optionStyle = 'bg-rose-950/60 border-rose-500 text-rose-300 font-bold';
                } else {
                  optionStyle = 'bg-slate-900/40 border-slate-800 text-slate-500 opacity-60';
                }
              }

              return (
                <button
                  key={oIdx}
                  disabled={hasAnswered}
                  onClick={() => onSelectOption(opt)}
                  className={`p-4 md:p-5 rounded-2xl border text-left text-sm md:text-base font-semibold transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                >
                  <span>{opt}</span>
                  {hasAnswered && isRightAnswer && (
                    <FaCheckCircle className="text-emerald-400 text-lg shrink-0" />
                  )}
                  {hasAnswered && isChosen && !isRightAnswer && (
                    <FaTimes className="text-rose-400 text-lg shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {hasAnswered && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className={`p-5 rounded-2xl border space-y-2 ${
                  isSelectedRight
                    ? 'bg-emerald-950/30 border-emerald-500/40'
                    : 'bg-rose-950/30 border-rose-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider">
                    {isSelectedRight ? (
                      <span className="text-emerald-400 flex items-center gap-1.5">
                        <FaCheckCircle /> Correct Answer
                      </span>
                    ) : (
                      <span className="text-rose-400 flex items-center gap-1.5">
                        <FaTimes /> Error Logged in Database
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">ID: #{currentTrap.id}</span>
                </div>

                <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
                  {currentTrap.explanation}
                </p>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={onNextTrap}
                    className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,195,255,0.3)]"
                  >
                    <span>{currentIndex < totalTraps - 1 ? 'Next Trap' : 'View Results'}</span>
                    <FaArrowRight />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
