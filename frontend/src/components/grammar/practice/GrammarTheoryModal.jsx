import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import ReactMarkdown from 'react-markdown';

export default function GrammarTheoryModal({ open, topicMeta, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="bg-[#0a0820] border border-[#00c3ff]/30 rounded-3xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0e0c1d]">
              <h3 className="text-xl font-bold text-white">
                Theory: <span className="text-[#00c3ff]">{topicMeta?.title || 'Grammar'}</span>
              </h3>
              <button onClick={onClose} className="text-[#a0a0a0] hover:text-white transition-colors">
                <FaTimes />
              </button>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar text-[#e0e0e0] leading-relaxed markdown-body">
              {topicMeta?.theory ? (
                <ReactMarkdown>{topicMeta.theory}</ReactMarkdown>
              ) : (
                <p>No theory available for this topic.</p>
              )}
            </div>
            <div className="p-6 border-t border-white/10 flex justify-end bg-[#0e0c1d]">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] font-bold rounded-full transition-all"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
