import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { useHangmanGame } from '../../hooks/games/useHangmanGame';
import { useSavedGameState } from '../../hooks/games/useSavedGameState';
import GameHeader from '../../components/games/shared/GameHeader';
import GameListSelector from '../../components/games/shared/GameListSelector';
import GameProgressDots from '../../components/games/shared/GameProgressDots';
import HangmanFigure from '../../components/games/hangman/HangmanFigure';
import HangmanMeaningCard from '../../components/games/hangman/HangmanMeaningCard';
import HangmanKeyboard from '../../components/games/hangman/HangmanKeyboard';
import HangmanResultBanner from '../../components/games/hangman/HangmanResultBanner';

export default function HangmanGame() {
  const navigate = useNavigate();
  const {
    lists, loading, showGame, shuffledWords, index, currentWord,
    mistakes, alphabet, foundLetters, splitWord, remainingLetters,
    selectedListId, setSelectedListId, score, isWon, isLost,
    loadLists, startGame, checkLetter, goNext, quitGame
  } = useHangmanGame();

  const [showMeaning, setShowMeaning] = useState(true);

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  const { hasSavedState, handleStartGame } = useSavedGameState('hangman', selectedListId, startGame);

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden">
      <GameHeader
        showGame={showGame}
        onBack={async () => {
          await quitGame();
          navigate('/app/dashboard');
        }}
        title={
          <>
            Hang<span className="text-[#00c3ff]">man</span>
          </>
        }
        rightContent={
          <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest">
            <span className="text-[#00c3ff]">✓ {score.correct}</span>
            <span className="text-white">✗ {score.wrong}</span>
            <button onClick={() => quitGame()} className="text-[#a0a0a0] hover:text-white transition-colors">
              <FaArrowLeft />
            </button>
          </div>
        }
      />

      <div className="max-w-4xl mx-auto px-6 md:px-12 py-10">
        {!showGame && (
          <GameListSelector
            lists={lists}
            selectedListId={selectedListId}
            onSelectList={setSelectedListId}
            loading={loading}
            hasSavedState={hasSavedState}
            onStart={handleStartGame}
          />
        )}

        {showGame && currentWord && (
          <div className="flex flex-col items-center gap-6 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
              <div className="bg-[#0e0c1d]/60 backdrop-blur-[10px] border border-[#00c3ff]/20 rounded-[20px] p-6 flex flex-col items-center shadow-[0_5px_15px_rgba(0,0,0,0.3)]">
                <HangmanFigure mistakes={mistakes} />

                <div className="flex gap-1.5 mt-3 mb-5">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div
                      key={n}
                      className={`h-2 w-6 rounded-full transition-colors ${n <= mistakes ? 'bg-white' : 'bg-[#a0a0a0]/20'}`}
                    />
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 justify-center">
                  {splitWord.map((char, i) =>
                    char === '|' ? (
                      <div key={i} className="w-4" />
                    ) : (
                      <div
                        key={i}
                        className={`w-9 h-10 flex items-center justify-center border-b-2 text-xl font-extrabold transition-all ${
                          foundLetters.includes(char)
                            ? 'border-[#00c3ff] text-[#00c3ff] drop-shadow-[0_0_5px_rgba(0,195,255,0.5)]'
                            : isLost
                            ? 'border-white text-white'
                            : 'border-[#a0a0a0]/40 text-transparent'
                        }`}
                      >
                        {foundLetters.includes(char) || isLost ? char : '_'}
                      </div>
                    )
                  )}
                </div>
              </div>

              <HangmanMeaningCard
                currentWord={currentWord}
                showMeaning={showMeaning}
                onToggleMeaning={() => setShowMeaning((prev) => !prev)}
                isLost={isLost}
              />
            </div>

            {!isWon && !isLost && (
              <HangmanKeyboard
                alphabet={alphabet}
                disabled={remainingLetters === 0 || mistakes === 6}
                onSelectLetter={checkLetter}
              />
            )}

            <HangmanResultBanner
              isWon={isWon}
              isLost={isLost}
              wordName={currentWord.name}
              onNext={goNext}
            />

            <GameProgressDots total={shuffledWords.length} currentIndex={index} />
          </div>
        )}
      </div>
    </div>
  );
}
