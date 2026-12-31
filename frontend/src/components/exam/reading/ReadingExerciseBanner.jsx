import { motion } from 'framer-motion';
import { FaDatabase, FaRedo } from 'react-icons/fa';
import { GiParrotHead } from 'react-icons/gi';

const PART_INSTRUCTIONS = {
  1: 'Read the text and choose the best word (A, B, C or D) for each gap.',
  2: 'Read the text and write exactly ONE word in each gap.',
  3: 'Use the root word in capitals to form a word that fits the gap.',
  4: 'Complete the second sentence using between 2 and 5 words, including the keyword in CAPITALS.',
  5: 'Read the article and choose the best answer (A, B or C) for each question.',
  6: 'Six sentences have been removed from the article. Choose from sentences (A–G) the one which fits each gap (1–6). There is one extra sentence.',
  7: 'Read the four text sections (A–D). For questions 1–10, match each statement with the correct section.'
};

export default function ReadingExerciseBanner({
  partNumber,
  mode,
  exercise,
  passageRef,
  onReload
}) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-2"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase font-extrabold tracking-widest text-[#00c3ff] flex items-center gap-1.5">
            {mode === 'ai' ? (
              <>
                <GiParrotHead className="text-sm" /> AI Personalized
              </>
            ) : (
              <>
                <FaDatabase /> Question Bank
              </>
            )}
          </span>
          <button
            onClick={() => onReload(mode)}
            className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1"
          >
            <FaRedo /> New Exercise
          </button>
        </div>
        <h2 className="text-2xl font-extrabold text-white">{exercise.title}</h2>
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
          {PART_INSTRUCTIONS[partNumber] || ''}
        </p>
      </motion.div>

      {exercise.text && (
        <motion.div
          ref={passageRef}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 md:p-8 rounded-2xl bg-[#0f172a]/80 border border-slate-700/60 shadow-xl text-base md:text-lg text-slate-200 leading-relaxed space-y-4 whitespace-pre-line"
        >
          {exercise.text}
        </motion.div>
      )}
    </>
  );
}
