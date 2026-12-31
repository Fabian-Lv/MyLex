import { motion } from 'framer-motion';
import { FaHeadphones } from 'react-icons/fa';
import { useListeningExam } from './ListeningExamContext';

export default function ListeningExerciseBanner() {
  const { exercise } = useListeningExam();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase font-extrabold tracking-widest text-[#00c3ff] flex items-center gap-1.5">
          <FaHeadphones /> Cambridge B2 Listening
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold text-xs border border-slate-700">
          Max 2 plays per recording
        </span>
      </div>
      <h2 className="text-2xl font-extrabold text-white">{exercise.title}</h2>
      <p className="text-sm text-slate-300 leading-relaxed">{exercise.instructions}</p>
    </motion.div>
  );
}
