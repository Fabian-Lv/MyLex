import { useNavigate } from 'react-router-dom';
import { FaExclamationCircle } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useWritingGame } from '../../hooks/games/useWritingGame';
import { useSavedGameState } from '../../hooks/games/useSavedGameState';
import GameHeader from '../../components/games/shared/GameHeader';
import GameListSelector from '../../components/games/shared/GameListSelector';
import WritingGameEditor from '../../components/games/writing/WritingGameEditor';
import WritingFeedbackCard from '../../components/games/writing/WritingFeedbackCard';

export default function WritingGame() {
  const navigate = useNavigate();
  const {
    lists, loading, showGame, shuffledWords, index, text, setText,
    selectedListId, setSelectedListId, aiFeedback, aiError, aiLoading,
    startGame, handleCheck, nextLevel, skipLevel, quitGame, currentWords
  } = useWritingGame();

  const { hasSavedState, handleStartGame } = useSavedGameState('writing', selectedListId, startGame);
  const batchLabel = `Batch ${Math.floor(index / 3) + 1} / ${Math.ceil(shuffledWords.length / 3)}`;

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full" />

      <GameHeader
        showGame={showGame}
        onBack={async () => {
          await quitGame();
          navigate('/app/dashboard');
        }}
        title={
          <>
            Writing <span className="text-[#00c3ff]">Skills</span>
          </>
        }
        mobileRightContent={
          <div className="md:hidden flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#a0a0a0]">
            {batchLabel}
          </div>
        }
        rightContent={
          <div className="hidden md:flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-[#a0a0a0]">
            {batchLabel}
          </div>
        }
      />

      <div className="w-full max-w-4xl mx-auto px-4 md:px-12 py-4 md:py-10 relative z-10">
        {!showGame && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <GameListSelector
              heading="Practice your grammar"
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
          {showGame && currentWords.length > 0 && (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-4 md:gap-6 mt-2 md:mt-0"
            >
              <WritingGameEditor
                currentWords={currentWords}
                text={text}
                onChangeText={setText}
                aiLoading={aiLoading}
                aiFeedback={aiFeedback}
                onSkip={skipLevel}
                onCheck={handleCheck}
                onNextLevel={nextLevel}
              />

              {aiError && (
                <div className="bg-white/10 border border-white/50 text-white p-4 rounded-[15px] flex items-center gap-3">
                  <FaExclamationCircle /> {aiError}
                </div>
              )}

              <WritingFeedbackCard aiFeedback={aiFeedback} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
