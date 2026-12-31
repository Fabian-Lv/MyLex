import { motion } from 'framer-motion';
import { FaVolumeUp, FaSearch, FaPuzzlePiece, FaCogs } from 'react-icons/fa';
import { BsTranslate } from 'react-icons/bs';
import { RiRobot3Fill } from 'react-icons/ri';

export default function DictionaryInputPanel({
  inputValue,
  onChangeInput,
  useAI,
  useAIContext,
  contextValue,
  onChangeContext,
  isLoading,
  translation,
  onOpenMobileSettings,
  onDefinition,
  onGrammar,
  onTranslate,
  onVoice
}) {
  const actions = [
    { label: 'Meaning', Icon: FaSearch, onClick: onDefinition, disabled: !inputValue.trim() || isLoading },
    { label: 'Grammar', Icon: FaPuzzlePiece, onClick: onGrammar, disabled: !inputValue.trim() || isLoading },
    { label: 'Translate', Icon: BsTranslate, onClick: onTranslate, disabled: !inputValue.trim() || isLoading },
    { label: 'Pronounce', Icon: FaVolumeUp, onClick: onVoice, disabled: !inputValue.trim() }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-[2] bg-[#0e0c1d] border border-white/5 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#00c3ff]/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10 flex-1 flex flex-col gap-4">
        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest block">
              Word or Phrase
            </label>
            <button
              onClick={onOpenMobileSettings}
              className="lg:hidden text-[#a0a0a0] hover:text-white transition-colors p-1"
              title="Settings"
            >
              <FaCogs size={18} />
            </button>
          </div>
          <textarea
            value={inputValue}
            onChange={(e) => onChangeInput(e.target.value)}
            placeholder="Enter a word, phrase, or sentence to analyze..."
            className="w-full h-24 md:h-28 bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-lg focus:border-[#00c3ff]/50 outline-none resize-none transition-colors"
          />
        </div>

        {useAI && useAIContext && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-3 block flex items-center gap-2">
              <RiRobot3Fill /> Context Paragraph
            </label>
            <textarea
              value={contextValue}
              onChange={(e) => onChangeContext(e.target.value)}
              placeholder="Paste the paragraph where you found this word to get a context-accurate definition..."
              className="w-full h-16 md:h-20 bg-[#00c3ff]/5 border border-[#00c3ff]/20 rounded-2xl p-4 text-[#e0e0e0] text-sm md:text-base focus:border-[#00c3ff]/50 outline-none resize-none transition-colors"
            />
          </motion.div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3 mt-4">
          {actions.map(({ label, Icon, onClick, disabled }) => (
            <button
              key={label}
              onClick={onClick}
              disabled={disabled}
              className={`py-2 md:py-3 rounded-xl font-bold flex flex-col items-center justify-center gap-1 md:gap-2 transition-all ${
                disabled
                  ? 'bg-white/5 text-[#a0a0a0] cursor-not-allowed'
                  : 'bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:scale-[1.02]'
              }`}
            >
              <Icon className="text-sm md:text-xl" />
              <span className="text-[10px] md:text-xs uppercase tracking-wider">{label}</span>
            </button>
          ))}
        </div>

        {(isLoading || translation) && (
          <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10 text-center">
            {isLoading && !translation ? (
              <span className="italic text-[#a0a0a0]">Loading...</span>
            ) : (
              <span className="text-white font-medium">{translation}</span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
