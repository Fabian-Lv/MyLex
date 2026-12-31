import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRandomGame } from '../../hooks/games/useRandomGame';
import { useSavedGameState } from '../../hooks/games/useSavedGameState';
import GameHeader from '../../components/games/shared/GameHeader';
import GameListSelector from '../../components/games/shared/GameListSelector';
import GameProgressDots from '../../components/games/shared/GameProgressDots';
import RandomFlashcard from '../../components/games/random/RandomFlashcard';

function getLapWords(shuffledWords, lap, difficulty) {
  if (lap === 1 || lap === 2) return shuffledWords;
  if (lap === 3) {
    return shuffledWords.filter(
      (w) =>
        difficulty.ultrahard.some((u) => u.id === w.id) ||
        difficulty.hard.some((h) => h.id === w.id) ||
        difficulty.normal.some((n) => n.id === w.id)
    );
  }
  if (lap === 4) {
    return shuffledWords.filter(
      (w) =>
        difficulty.ultrahard.some((u) => u.id === w.id) ||
        difficulty.hard.some((h) => h.id === w.id)
    );
  }
  if (lap === 5) {
    return shuffledWords.filter((w) => difficulty.ultrahard.some((u) => u.id === w.id));
  }
  return [];
}

export default function RandomGame() {
  const navigate = useNavigate();
  const {
    lists, loading, showGame, shuffledWords, index, face, setFace,
    lap, showElement, difficulty, selectedListId, setSelectedListId,
    loadLists, startGame, next, quitGame, playSound
  } = useRandomGame();

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  const { hasSavedState, handleStartGame } = useSavedGameState('random', selectedListId, startGame);

  const word = shuffledWords[index];
  const lapWords = getLapWords(shuffledWords, lap, difficulty);
  const currentWordIndexInLap = word ? lapWords.findIndex((w) => w.id === word.id) : 0;
  const displayIndex = currentWordIndexInLap >= 0 ? currentWordIndexInLap : 0;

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
            Random <span className="text-[#00c3ff]">Repetition</span>
          </>
        }
        rightContent={
          <div className="text-xs text-[#a0a0a0] uppercase tracking-widest font-bold text-center md:text-right">
            Lap <span className="text-[#00c3ff]">{lap}</span>/5 <span className="hidden md:inline">·</span>
            <br className="md:hidden" />
            <span className="md:hidden"> </span>
            Card <span className="text-[#00c3ff]">{displayIndex + 1}</span>/{lapWords.length}
          </div>
        }
      />

      <div className="max-w-4xl mx-auto px-6 md:px-12 py-10">
        {!showGame && (
          <GameListSelector
            heading="Select a List to Practice"
            lists={lists}
            selectedListId={selectedListId}
            onSelectList={setSelectedListId}
            loading={loading}
            hasSavedState={hasSavedState}
            onStart={handleStartGame}
          />
        )}

        {showGame && word && showElement && (
          <div className="flex flex-col items-center gap-6 mt-4">
            <RandomFlashcard
              word={word}
              face={face}
              onFlip={() => setFace(2)}
              onPlaySound={playSound}
              onRate={next}
              difficulty={difficulty}
              index={index}
              lap={lap}
            />
            <GameProgressDots total={lapWords.length} currentIndex={displayIndex} />
          </div>
        )}

        {showGame && !showElement && (
          <div className="flex flex-col items-center justify-center gap-4 mt-20 text-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#00c3ff] border-t-transparent" />
            <p className="text-[#a0a0a0] italic">Preparing next lap...</p>
          </div>
        )}
      </div>
    </div>
  );
}
