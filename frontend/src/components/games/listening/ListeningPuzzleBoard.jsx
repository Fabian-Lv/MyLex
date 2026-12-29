import { motion } from 'framer-motion';
import { GrLinkNext } from 'react-icons/gr';

export default function ListeningPuzzleBoard({
  puzzle,
  subIndex,
  currentWord,
  userAnswers,
  onChangeAnswer,
  gameStatus,
  inputRef,
  onVerify,
  onNextExample,
  onCompleteRound
}) {
  const examplesCount = puzzle?.examples.length || 1;
  const activeExample = puzzle?.examples[subIndex];

  const handleVerify = () => {
    const currentBlanks = {};
    if (activeExample) {
      activeExample.forEach((item) => {
        if (item.type === 'blank') currentBlanks[item.id] = item.correct;
      });
    } else {
      currentBlanks.main = currentWord.name;
    }
    onVerify(currentBlanks);
  };

  return (
    <div className="w-full max-w-3xl bg-[#0e0c1d]/40 backdrop-blur-md border border-[#ffffff05] rounded-[20px] md:rounded-[40px] p-4 md:p-8 shadow-2xl space-y-4 md:space-y-8">
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-black text-[#00c3ff] uppercase tracking-[4px]">
            Example {subIndex + 1} of {examplesCount}
          </h3>
          <div className="h-1 flex-1 mx-4 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#00c3ff] transition-all duration-500"
              style={{ width: `${((subIndex + 1) / examplesCount) * 100}%` }}
            />
          </div>
        </div>

        {activeExample && (
          <div className="bg-white/5 p-4 md:p-8 rounded-[20px] md:rounded-[35px] border border-white/5 leading-loose text-base md:text-xl flex flex-wrap items-center justify-center gap-x-2 gap-y-2 md:gap-y-4 shadow-inner min-h-[100px] md:min-h-[140px]">
            {activeExample.map((item, j) =>
              item.type === 'text' ? (
                <span key={j} className="text-white/80 tracking-normal mx-1">{item.content}</span>
              ) : (
                <span key={j} className="inline-flex items-center mx-1">
                  {item.prefix && <span className="text-white/80 mr-1">{item.prefix}</span>}
                  <input
                    ref={item.isMain ? inputRef : null}
                    type="text"
                    value={userAnswers[item.id] || ''}
                    onChange={(e) => onChangeAnswer(item.id, e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && gameStatus === 'playing' && document.getElementById('verify-btn')?.click()}
                    disabled={gameStatus !== 'playing'}
                    autoFocus={item.isMain}
                    placeholder={item.isMain ? '???' : '...'}
                    style={{ width: `${item.correct.length * 1.2 + 2}ch` }}
                    className={`bg-[#071320] border-b-2 px-3 py-0.5 text-center transition-all outline-none font-bold ${
                      gameStatus === 'playing'
                        ? item.isMain
                          ? 'border-[#00c3ff] text-white'
                          : 'border-[#00c3ff]/30 focus:border-[#00c3ff] text-[#00c3ff]'
                        : (userAnswers[item.id] || '').trim().toLowerCase() === item.correct.toLowerCase()
                        ? 'border-[#00c3ff] text-[#00c3ff]'
                        : 'border-white text-white'
                    }`}
                  />
                  {item.suffix && <span className="text-white/20 ml-1">{item.suffix}</span>}
                </span>
              )
            )}
          </div>
        )}

        {(!currentWord.examples || currentWord.examples.length === 0) && (
          <div className="text-center py-10 bg-white/5 rounded-[40px] border border-dashed border-white/10">
            <p className="text-[#a0a0a0] font-bold uppercase tracking-widest text-xs mb-6">
              Type the word you hear
            </p>
            <input
              type="text"
              value={userAnswers.main || ''}
              onChange={(e) => onChangeAnswer('main', e.target.value)}
              disabled={gameStatus !== 'playing'}
              className={`bg-[#071320] border-4 rounded-3xl px-10 py-5 text-center text-3xl font-black outline-none transition-all ${
                gameStatus === 'playing'
                  ? 'border-[#00c3ff]/30 focus:border-[#00c3ff] text-white'
                  : (userAnswers.main || '').trim().toLowerCase() === currentWord.name.toLowerCase()
                  ? 'border-[#00c3ff] text-[#00c3ff]'
                  : 'border-white text-white'
              }`}
              placeholder="???"
            />
          </div>
        )}
      </div>

      {gameStatus === 'playing' ? (
        <button
          id="verify-btn"
          onClick={handleVerify}
          className="w-full py-4 md:py-6 bg-gradient-to-r from-[#00c3ff] to-[#0080ff] text-black font-black rounded-full uppercase tracking-[2px] shadow-[0_0_30px_rgba(0,195,255,0.3)] hover:scale-[1.02] active:scale-95 transition-all text-xs md:text-base"
        >
          Verify Example
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className={`text-sm md:text-xl font-black uppercase tracking-widest ${gameStatus === 'won' ? 'text-[#00c3ff]' : 'text-white'}`}>
            {gameStatus === 'won' ? '✓ Perfectly Done!' : '✗ Check your mistakes'}
          </div>
          {subIndex + 1 < (puzzle?.examples.length || 0) ? (
            <button
              onClick={onNextExample}
              className="w-full py-4 md:py-6 bg-white text-black font-black rounded-full uppercase tracking-[2px] flex items-center justify-center gap-4 hover:bg-[#00c3ff] transition-all shadow-xl text-xs md:text-base"
            >
              Next Example <GrLinkNext />
            </button>
          ) : (
            <button
              onClick={onCompleteRound}
              className="w-full py-4 md:py-6 bg-[#00c3ff] text-black font-black rounded-full uppercase tracking-[2px] flex items-center justify-center gap-4 hover:shadow-[0_0_40px_rgba(0,195,255,0.5)] transition-all text-xs md:text-base"
            >
              Complete Round <GrLinkNext />
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
}
