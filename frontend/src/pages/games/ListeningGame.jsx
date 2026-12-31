import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useListeningGame } from '../../hooks/games/useListeningGame';
import { useSavedGameState } from '../../hooks/games/useSavedGameState';
import GameHeader from '../../components/games/shared/GameHeader';
import GameListSelector from '../../components/games/shared/GameListSelector';
import GameProgressDots from '../../components/games/shared/GameProgressDots';
import ListeningAudioControls from '../../components/games/listening/ListeningAudioControls';
import ListeningPuzzleBoard from '../../components/games/listening/ListeningPuzzleBoard';
import ListeningResultSummary from '../../components/games/listening/ListeningResultSummary';

export default function ListeningGame() {
  const navigate = useNavigate();
  const {
    lists, loading, showGame, shuffledWords, index, userAnswers, setUserAnswers,
    gameStatus, selectedListId, setSelectedListId, score, setGameStatus,
    startGame, handleAnswer, nextLevel, quitGame,
    subIndex, setSubIndex, inputRef, currentWord, puzzle, overrideLang, setOverrideLang,
    audioState, toggleAudio
  } = useListeningGame();

  const { hasSavedState, handleStartGame } = useSavedGameState('listening', selectedListId, startGame);

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden">
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full" />

      <GameHeader
        showGame={showGame}
        onBack={async () => {
          await quitGame();
          navigate('/app/dashboard');
        }}
        title={
          <>
            Listening <span className="text-[#00c3ff]">Practice</span>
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
              heading="Sharpen your ears"
              emptyMessage="No lists found. Go add some words first!"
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
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex flex-col items-center gap-4 md:gap-8 mt-2 md:mt-4"
            >
              <ListeningAudioControls
                overrideLang={overrideLang}
                onChangeLang={setOverrideLang}
                audioState={audioState}
                onToggleAudio={toggleAudio}
              />

              <ListeningPuzzleBoard
                puzzle={puzzle}
                subIndex={subIndex}
                currentWord={currentWord}
                userAnswers={userAnswers}
                onChangeAnswer={(id, val) => setUserAnswers((prev) => ({ ...prev, [id]: val }))}
                gameStatus={gameStatus}
                inputRef={inputRef}
                onVerify={handleAnswer}
                onNextExample={() => {
                  setSubIndex(subIndex + 1);
                  setGameStatus('playing');
                }}
                onCompleteRound={() => {
                  setSubIndex(0);
                  nextLevel();
                }}
              />

              <ListeningResultSummary
                gameStatus={gameStatus}
                currentWord={currentWord}
                puzzle={puzzle}
                subIndex={subIndex}
              />

              <div className="mt-4 md:mt-8 flex items-center justify-center gap-2 md:gap-4 w-full">
                <span className="text-[10px] text-[#a0a0a0] font-bold uppercase tracking-widest">Progress</span>
                <GameProgressDots total={shuffledWords.length} currentIndex={index} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
