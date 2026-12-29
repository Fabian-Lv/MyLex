import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useVisualMemoryGame } from '../../hooks/games/useVisualMemoryGame';
import { useSavedGameState } from '../../hooks/games/useSavedGameState';
import GameHeader from '../../components/games/shared/GameHeader';
import GameListSelector from '../../components/games/shared/GameListSelector';
import GameProgressDots from '../../components/games/shared/GameProgressDots';
import VisualMemoryBoard from '../../components/games/visualMemory/VisualMemoryBoard';

export default function VisualMemoryGame() {
  const navigate = useNavigate();
  const {
    lists, loading, showGame, shuffledWords, index, choices,
    gameStatus, selectedListId, setSelectedListId, score,
    loadLists, startGame, handleAnswer, nextLevel, quitGame
  } = useVisualMemoryGame();

  useEffect(() => {
    loadLists();
  }, [loadLists]);

  const { hasSavedState, handleStartGame } = useSavedGameState('visual', selectedListId, startGame);
  const currentWord = shuffledWords[index];

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#00c3ff]/5 blur-[100px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#00c3ff]/5 blur-[100px] rounded-full" />

      <GameHeader
        showGame={showGame}
        onBack={async () => {
          await quitGame();
          navigate('/app/dashboard');
        }}
        title={
          <>
            Visual <span className="text-[#00c3ff]">Memory</span>
          </>
        }
        mobileRightContent={
          <div className="md:hidden flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
            <span className="text-[#00c3ff]">✓ {score.correct}</span>
            <span className="text-white">✗ {score.wrong}</span>
            <span className="text-[#a0a0a0] ml-1">{index + 1}/{shuffledWords.length}</span>
          </div>
        }
        rightContent={
          <div className="hidden md:flex items-center gap-4 text-xs font-bold uppercase tracking-widest">
            <span className="text-[#00c3ff]">✓ {score.correct}</span>
            <span className="text-white">✗ {score.wrong}</span>
            <span className="text-[#a0a0a0] ml-2">{index + 1}/{shuffledWords.length}</span>
          </div>
        }
      />

      <div className="w-full max-w-4xl mx-auto px-4 md:px-12 py-4 md:py-10 relative z-10">
        {!showGame && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <GameListSelector
              heading="Choose a list to test your memory"
              emptyMessage="No lists found. Create one first!"
              lists={lists}
              selectedListId={selectedListId}
              onSelectList={setSelectedListId}
              loading={loading}
              hasSavedState={hasSavedState}
              onStart={handleStartGame}
            />
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {showGame && currentWord && (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col items-center gap-8 mt-4"
            >
              <VisualMemoryBoard
                currentWord={currentWord}
                choices={choices}
                gameStatus={gameStatus}
                onSelectChoice={handleAnswer}
                onNextLevel={nextLevel}
              />

              <div className="mt-4 md:mt-8">
                <GameProgressDots total={shuffledWords.length} currentIndex={index} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
