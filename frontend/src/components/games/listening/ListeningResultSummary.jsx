import { Fragment } from 'react';
import { motion } from 'framer-motion';

export default function ListeningResultSummary({
  gameStatus,
  currentWord,
  puzzle,
  subIndex
}) {
  if (gameStatus === 'playing') return null;

  const hiddenBlanks = puzzle?.examples?.[subIndex]?.filter(
    (item) => item.type === 'blank' && !item.isMain
  ) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-2 md:gap-5 text-center mt-2 md:mt-4"
    >
      <p className="text-sm md:text-xl">
        The spoken word was <span className="text-white font-bold">&quot;{currentWord.name}&quot;</span>
      </p>

      {hiddenBlanks.length > 0 && (
        <p className="text-xs md:text-base text-[#00c3ff]">
          Hidden words:{' '}
          {hiddenBlanks.map((item, idx) => (
            <Fragment key={item.id}>
              <span className="font-bold text-white">&quot;{item.correct}&quot;</span>
              {idx < hiddenBlanks.length - 1 ? ', ' : ''}
            </Fragment>
          ))}
        </p>
      )}

      <p className="text-[#a0a0a0] italic text-xs md:text-sm">Meaning: {currentWord.meaning}</p>
    </motion.div>
  );
}
