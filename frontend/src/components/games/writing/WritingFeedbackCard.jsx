import { motion } from 'framer-motion';
import { FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import aiLogo from '../../../assets/icons/ai.png';

export default function WritingFeedbackCard({ aiFeedback }) {
  if (!aiFeedback) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-4 md:mt-8 bg-[#0e0c1d]/60 backdrop-blur-xl border border-[#00c3ff]/20 rounded-[16px] md:rounded-[24px] p-4 md:p-6 shadow-2xl"
    >
      <div className="flex items-center gap-3 mb-5 pb-4">
        <div className="p-1.5 rounded-xl flex items-center justify-center w-12 h-12">
          <img src={aiLogo} alt="AI Logo" className="w-12 h-12 object-contain" />
        </div>
        <h3 className="text-white font-bold text-sm tracking-widest uppercase">
          AI <span className="text-[#00c3ff]">Feedback</span>
        </h3>
      </div>

      <div className="space-y-5">
        <div>
          <h4 className="text-[10px] text-[#a0a0a0] uppercase tracking-widest mb-1.5 font-bold">
            Correction
          </h4>
          <p className="text-sm md:text-lg text-white font-medium bg-[#071320]/50 p-3 md:p-4 rounded-xl border border-[#ffffff05]">
            {aiFeedback.corrected_text}
          </p>
        </div>

        <div>
          <h4 className="text-[10px] text-[#a0a0a0] uppercase tracking-widest mb-1.5 font-bold">
            Explanation
          </h4>
          <p className="text-xs md:text-sm text-[#c0c0c0] leading-relaxed">
            {aiFeedback.explanation}
          </p>
        </div>

        <div className="flex items-center pt-4 border-t border-[#ffffff10]">
          {aiFeedback.words_used_correctly ? (
            <span className="flex items-center gap-2 text-[#00c3ff] text-xs font-bold uppercase tracking-wider">
              <FaCheckCircle size={14} /> Required words used correctly
            </span>
          ) : (
            <span className="flex items-center gap-2 text-white text-xs font-bold uppercase tracking-wider">
              <FaExclamationCircle size={14} /> Missing or incorrect usage
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
