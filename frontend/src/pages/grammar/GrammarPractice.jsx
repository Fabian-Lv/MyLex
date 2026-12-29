import { GrPrevious } from 'react-icons/gr';
import { motion, AnimatePresence } from 'framer-motion';
import { useGrammarPracticePage } from '../../hooks/grammar/useGrammarPracticePage';
import GrammarTheoryModal from '../../components/grammar/practice/GrammarTheoryModal';
import GrammarExerciseRenderer from '../../components/grammar/practice/GrammarExerciseRenderer';

export default function GrammarPractice() {
  const {
    exercises,
    loadingExercises,
    currentExerciseIndex,
    exercise,
    currentTopicMeta,
    showTheoryModal,
    setShowTheoryModal,
    handleQuit,
    handleExerciseComplete
  } = useGrammarPracticePage();

  if (loadingExercises) {
    return (
      <div className="min-h-screen bg-[#071320] flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#00c3ff] border-t-transparent" />
      </div>
    );
  }

  if (!exercises || exercises.length === 0 || !exercise) {
    return (
      <div className="min-h-screen bg-[#071320] flex flex-col items-center justify-center p-4">
        <p className="text-[#a0a0a0] mb-4">Could not generate exercises with this list.</p>
        <button
          onClick={handleQuit}
          className="px-6 py-2 bg-[#00c3ff]/10 text-[#00c3ff] rounded-full border border-[#00c3ff]/30"
        >
          Return to menu
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full" />

      <header className="relative z-10 flex items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md bg-[#071320]/80">
        <button
          onClick={handleQuit}
          className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-xs"
        >
          <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
          Quit
        </button>

        <div className="text-xs font-bold uppercase tracking-widest text-[#00c3ff] px-4 py-1.5 bg-[#00c3ff]/10 rounded-full border border-[#00c3ff]/30 shadow-[0_0_10px_rgba(0,195,255,0.2)]">
          {currentExerciseIndex + 1} / {exercises.length}
        </div>
      </header>

      <div className="w-full max-w-3xl mx-auto px-4 py-8 md:py-16 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={exercise.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="bg-[#0e0c1d]/60 backdrop-blur-xl border border-[#00c3ff]/20 rounded-[30px] p-6 md:p-12 shadow-2xl"
          >
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setShowTheoryModal(true)}
                className="text-[#00c3ff] hover:text-white text-xs font-bold uppercase tracking-widest border border-[#00c3ff]/30 hover:bg-[#00c3ff]/20 px-3 py-1.5 rounded-full transition-all"
              >
                View Theory
              </button>
            </div>
            <GrammarExerciseRenderer exercise={exercise} onComplete={handleExerciseComplete} />
          </motion.div>
        </AnimatePresence>
      </div>

      <GrammarTheoryModal
        open={showTheoryModal}
        topicMeta={currentTopicMeta}
        onClose={() => setShowTheoryModal(false)}
      />
    </div>
  );
}
