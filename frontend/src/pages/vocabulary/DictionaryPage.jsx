import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDictionaryMenu } from '../../hooks/vocabulary/useDictionaryMenu';
import DictionaryElementCard from '../../components/dictionary/DictionaryElementCard';
import DictionaryGrammarCard from '../../components/dictionary/DictionaryGrammarCard';
import VocabularyHeader from '../../components/vocabulary/shared/VocabularyHeader';
import DictionaryInputPanel from '../../components/vocabulary/dictionary/DictionaryInputPanel';
import DictionarySettingsPanel from '../../components/vocabulary/dictionary/DictionarySettingsPanel';
import '../../styles/dictionary.css';

export default function DictionaryPage() {
  const navigate = useNavigate();
  const [selectedObjects, setSelectedObjects] = useState([]);
  const [grammarData, setGrammarData] = useState(null);
  const [showMobileSettings, setShowMobileSettings] = useState(false);

  const {
    inputValue,
    setInputValue,
    contextValue,
    setContextValue,
    translation,
    useAI,
    setUseAI,
    useAIContext,
    handleUseAIContextChange,
    sourceLang,
    setSourceLang,
    targetLang,
    setTargetLang,
    audioLang,
    handleAudioLangChange,
    handleGrammar,
    handleTranslate,
    handleDefinition,
    handleVoice,
    pronunciationResult,
    phoneticsStyle,
    setPhoneticsStyle,
    handleGetPronunciation,
    isLoading
  } = useDictionaryMenu({
    propSelectedObjects: selectedObjects,
    propSetSelectedObjects: setSelectedObjects,
    propSetGrammarData: setGrammarData
  });

  const settingsProps = {
    useAI,
    onToggleAI: () => setUseAI(!useAI),
    useAIContext,
    onToggleAIContext: () => {
      if (useAI) handleUseAIContextChange(!useAIContext);
    },
    sourceLang,
    onChangeSourceLang: setSourceLang,
    targetLang,
    onChangeTargetLang: setTargetLang,
    audioLang,
    onChangeAudioLang: handleAudioLangChange,
    phoneticsStyle,
    onChangePhoneticsStyle: setPhoneticsStyle,
    inputValue,
    isLoading,
    onGetPronunciation: handleGetPronunciation,
    pronunciationResult
  };

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-x-hidden pb-12">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      <VocabularyHeader
        onBack={() => navigate('/app/dashboard')}
        title={
          <>
            Global <span className="text-[#00c3ff]">Dictionary</span>
          </>
        }
      />

      <div className="w-full max-w-6xl mx-auto px-4 md:px-12 py-4 md:py-10 relative z-10 animate-fadeIn">
        <div className="text-center mb-10">
          <p className="text-[#a0a0a0] text-sm md:text-base max-w-2xl mx-auto font-medium">
            Search for words, analyze grammar, translate phrases, and practice pronunciation using AI.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <DictionaryInputPanel
            inputValue={inputValue}
            onChangeInput={setInputValue}
            useAI={useAI}
            useAIContext={useAIContext}
            contextValue={contextValue}
            onChangeContext={setContextValue}
            isLoading={isLoading}
            translation={translation}
            onOpenMobileSettings={() => setShowMobileSettings(true)}
            onDefinition={handleDefinition}
            onGrammar={handleGrammar}
            onTranslate={handleTranslate}
            onVoice={handleVoice}
          />

          <div className="hidden lg:flex flex-col flex-[1]">
            <DictionarySettingsPanel {...settingsProps} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showMobileSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm lg:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowMobileSettings(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl"
            >
              <DictionarySettingsPanel
                {...settingsProps}
                showMobileClose
                onCloseMobile={() => setShowMobileSettings(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {selectedObjects.length > 0 && (
        <DictionaryElementCard
          selectedObjects={selectedObjects}
          setSelectedObjects={setSelectedObjects}
        />
      )}

      {grammarData && (
        <DictionaryGrammarCard
          grammarData={grammarData}
          onClose={() => setGrammarData(null)}
        />
      )}
    </div>
  );
}
