import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaStar } from 'react-icons/fa';

export default function VocabularyWordUsedModal({ words, onClose }) {
  useEffect(() => {
    if (words && words.length > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000); // Cerrar automáticamente después de 4 segundos
      return () => clearTimeout(timer);
    }
  }, [words, onClose]);

  if (!words || words.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto transition-opacity" onClick={onClose}></div>
      <AnimatePresence>
        <motion.div
          initial={{ scale: 0.5, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.5, opacity: 0, y: -50 }}
          className="relative z-10 bg-[#0e0c1d] border-2 border-[#00c3ff]/50 rounded-3xl p-8 max-w-sm w-full mx-4 text-center pointer-events-auto"
        >
          <div className="absolute -top-10 left-1/2 transform -translate-x-1/2">
             <div className="bg-gradient-to-br from-[#00c3ff] to-[#0080ff] text-white w-20 h-20 rounded-full flex items-center justify-center animate-bounce" style={{ animationDuration: '2s' }}>
               <FaStar size={40} className="text-white" />
             </div>
          </div>
          
          <h2 className="mt-10 text-3xl font-black text-[#00c3ff] mb-2">
            Excellent!
          </h2>
          <p className="text-[#a0a0a0] text-sm mb-6 font-medium">
            You have used {words.length > 1 ? 'new words' : 'a word'} from your vocabulary list.
          </p>
          
          <div className="space-y-3 max-h-48 overflow-y-auto pr-1 custom-scroll">
            {words.map((w, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                className="bg-white/5 border border-[#00c3ff]/30 rounded-2xl p-4 flex flex-col items-center justify-center hover:bg-white/10 transition-colors"
              >
                <span className="text-xl font-bold text-white mb-1">{w.name}</span>
                <span className="text-xs text-[#00c3ff] uppercase tracking-widest font-bold text-center">{w.meaning}</span>
                
                {(w.past || w.gerund || w.participle) && (
                  <div className="flex flex-wrap gap-2 justify-center mt-3">
                    {w.past && <span className="text-[10px] bg-[#0080ff]/20 border border-[#0080ff]/30 text-[#00c3ff] px-2 py-1 rounded-md uppercase tracking-wider font-bold">Past: {w.past}</span>}
                    {w.gerund && <span className="text-[10px] bg-[#0080ff]/20 border border-[#0080ff]/30 text-[#00c3ff] px-2 py-1 rounded-md uppercase tracking-wider font-bold">Gerund: {w.gerund}</span>}
                    {w.participle && <span className="text-[10px] bg-[#0080ff]/20 border border-[#0080ff]/30 text-[#00c3ff] px-2 py-1 rounded-md uppercase tracking-wider font-bold">Participle: {w.participle}</span>}
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          <div className="mt-6">
            <p className="text-xs text-[#00c3ff] font-bold uppercase tracking-widest animate-pulse">+ Keep it up!</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
