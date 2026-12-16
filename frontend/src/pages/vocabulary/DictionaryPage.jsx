import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlay, FaVolumeUp, FaLanguage, FaSearch, FaPuzzlePiece, FaCogs, FaTimes } from 'react-icons/fa';
import { BsTranslate } from 'react-icons/bs';
import { RiRobot3Fill } from 'react-icons/ri';
import { GrPrevious } from 'react-icons/gr';
import { useNavigate } from 'react-router-dom';

import { useDictionaryMenu } from '../../hooks/vocabulary/useDictionaryMenu';
import DictionaryElementCard from '../../components/dictionary/DictionaryElementCard';
import DictionaryGrammarCard from '../../components/dictionary/DictionaryGrammarCard';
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
    propSetGrammarData: setGrammarData,
  });

  const languages = [
    { code: "auto", name: "Detect" },
    { code: "en", name: "English" },
    { code: "es", name: "Spanish" },
    { code: "fr", name: "French" },
    { code: "de", name: "German" },
    { code: "it", name: "Italian" },
    { code: "pt", name: "Portuguese" },
    { code: "ja", name: "Japanese" },
    { code: "zh", name: "Chinese" },
    { code: "ru", name: "Russian" },
    { code: "ko", name: "Korean" },
  ];

  const settingsPanelContent = (
    <div className="bg-[#0e0c1d] border border-white/5 rounded-3xl p-6 shadow-2xl relative flex flex-col gap-6 w-full h-full">
      
      {showMobileSettings && (
        <button
          onClick={() => setShowMobileSettings(false)}
          className="absolute top-4 right-4 text-[#a0a0a0] hover:text-white lg:hidden z-10 p-2 bg-black/50 rounded-full"
        >
          <FaTimes size={16} />
        </button>
      )}

      <div className="flex items-center gap-2 border-b border-white/10 pb-4">
        <FaCogs className="text-[#a0a0a0]" />
        <h3 className="font-bold text-[#a0a0a0] uppercase tracking-widest text-xs">Settings</h3>
      </div>

      <div className="flex flex-col gap-5">
        
        {/* AI Toggles */}
        <div className="flex flex-col gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold text-[#ccc]">AI Mode</span>
            <button
              onClick={() => setUseAI(!useAI)}
              className={`border-none rounded-full px-4 py-1.5 cursor-pointer font-bold text-xs transition-colors flex items-center gap-2 ${useAI ? 'bg-[#00c3ff] text-black' : 'bg-[#444] text-white'}`}
            >
              <RiRobot3Fill /> {useAI ? "ON" : "OFF"}
            </button>
          </div>

          <div className={`flex justify-between items-center ${!useAI ? 'opacity-50' : ''}`}>
            <span className="text-sm font-bold text-[#ccc]">AI Context Input</span>
            <button
              onClick={() => { if (useAI) handleUseAIContextChange(!useAIContext); }}
              disabled={!useAI}
              title={!useAI ? "Enable AI Mode to use context" : "Provide a paragraph to get context-aware definitions"}
              className={`border-none rounded-full px-4 py-1.5 font-bold text-xs transition-colors flex items-center gap-2 ${
                !useAI ? 'bg-white/5 text-[#a0a0a0] cursor-not-allowed' :
                useAIContext ? 'bg-[#00c3ff] text-black cursor-pointer' : 'bg-[#444] text-white cursor-pointer'
              }`}
            >
              {useAIContext && useAI ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        {/* Language Selectors */}
        <div className="flex flex-col gap-3">
          <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest flex items-center gap-2">
            <FaLanguage size={14} /> Translation Languages
          </label>
          <div className="flex items-center gap-2">
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer"
            >
              {languages.map((l) => (<option key={l.code} value={l.code} className="bg-[#0e0c1d]">{l.name}</option>))}
            </select>
            <span className="text-[#a0a0a0]">➜</span>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer"
            >
              {languages.filter((l) => l.code !== "auto").map((l) => (<option key={l.code} value={l.code} className="bg-[#0e0c1d]">{l.name}</option>))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest flex items-center gap-2">
            <FaVolumeUp size={14} /> Audio Language
          </label>
          <select
            value={audioLang}
            onChange={(e) => handleAudioLangChange(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer"
          >
            {languages.filter((l) => l.code !== "auto").map((l) => (<option key={l.code} value={l.code} className="bg-[#0e0c1d]">{l.name}</option>))}
          </select>
        </div>

        {/* Pronunciation Help */}
        <div className="flex flex-col gap-3 mt-4 border-t border-white/10 pt-4">
          <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest">
            Pronunciation Help
          </label>
          <select
            value={phoneticsStyle}
            onChange={(e) => setPhoneticsStyle(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer"
          >
            <option value="native" className="bg-[#0e0c1d]">Native Phonetics</option>
            <option value="ipa" className="bg-[#0e0c1d]">Universal (IPA)</option>
          </select>
          <button
            onClick={handleGetPronunciation}
            disabled={!inputValue.trim() || isLoading}
            className="w-full bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 transition-colors rounded-xl py-2 text-sm font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Get Text Phonetics
          </button>
          {pronunciationResult && (
            <div className="bg-[#00c3ff]/10 border border-[#00c3ff]/30 rounded-xl p-3">
              <p className="text-white text-sm break-words">{pronunciationResult}</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-x-hidden pb-12">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md bg-[#071320]/80">
        <div className="flex w-full md:w-auto justify-between items-center">
          <button
            onClick={() => navigate('/app/dashboard')}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
        </div>

        <h1 className="text-xl md:text-2xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] flex items-center gap-2">
          Global <span className="text-[#00c3ff]">Dictionary</span>
        </h1>

        <div className="w-24 hidden md:block" />
      </header>

      <div className="w-full max-w-6xl mx-auto px-4 md:px-12 py-4 md:py-10 relative z-10 animate-fadeIn">
        <div className="text-center mb-10">
          <p className="text-[#a0a0a0] text-sm md:text-base max-w-2xl mx-auto font-medium">
            Search for words, analyze grammar, translate phrases, and practice pronunciation using AI.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* MAIN INPUT PANEL */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-[2] bg-[#0e0c1d] border border-white/5 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col"
          >
            {/* Background glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#00c3ff]/5 rounded-full blur-[80px] pointer-events-none"></div>
            
            <div className="relative z-10 flex-1 flex flex-col gap-4">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest block">
                    Word or Phrase
                  </label>
                  <button
                    onClick={() => setShowMobileSettings(true)}
                    className="lg:hidden text-[#a0a0a0] hover:text-white transition-colors p-1"
                    title="Settings"
                  >
                    <FaCogs size={18} />
                  </button>
                </div>
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Enter a word, phrase, or sentence to analyze..."
                  className="w-full h-24 md:h-28 bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-lg focus:border-[#00c3ff]/50 outline-none resize-none transition-colors"
                />
              </div>

              {(useAI && useAIContext) && (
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
                    onChange={(e) => setContextValue(e.target.value)}
                    placeholder="Paste the paragraph where you found this word to get a context-accurate definition..."
                    className="w-full h-16 md:h-20 bg-[#00c3ff]/5 border border-[#00c3ff]/20 rounded-2xl p-4 text-[#e0e0e0] text-sm md:text-base focus:border-[#00c3ff]/50 outline-none resize-none transition-colors"
                  />
                </motion.div>
              )}

              {/* ACTION BUTTONS */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3 mt-4">
                <button
                  onClick={handleDefinition}
                  disabled={!inputValue.trim() || isLoading}
                  className={`py-2 md:py-3 rounded-xl font-bold flex flex-col items-center justify-center gap-1 md:gap-2 transition-all ${
                    !inputValue.trim() || isLoading
                      ? 'bg-white/5 text-[#a0a0a0] cursor-not-allowed'
                      : 'bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:scale-[1.02]'
                  }`}
                >
                  <FaSearch className="text-sm md:text-xl" />
                  <span className="text-[10px] md:text-xs uppercase tracking-wider">Meaning</span>
                </button>

                <button
                  onClick={handleGrammar}
                  disabled={!inputValue.trim() || isLoading}
                  className={`py-2 md:py-3 rounded-xl font-bold flex flex-col items-center justify-center gap-1 md:gap-2 transition-all ${
                    !inputValue.trim() || isLoading
                      ? 'bg-white/5 text-[#a0a0a0] cursor-not-allowed'
                      : 'bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:scale-[1.02]'
                  }`}
                >
                  <FaPuzzlePiece className="text-sm md:text-xl" />
                  <span className="text-[10px] md:text-xs uppercase tracking-wider">Grammar</span>
                </button>

                <button
                  onClick={handleTranslate}
                  disabled={!inputValue.trim() || isLoading}
                  className={`py-2 md:py-3 rounded-xl font-bold flex flex-col items-center justify-center gap-1 md:gap-2 transition-all ${
                    !inputValue.trim() || isLoading
                      ? 'bg-white/5 text-[#a0a0a0] cursor-not-allowed'
                      : 'bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:scale-[1.02]'
                  }`}
                >
                  <BsTranslate className="text-sm md:text-xl" />
                  <span className="text-[10px] md:text-xs uppercase tracking-wider">Translate</span>
                </button>

                <button
                  onClick={handleVoice}
                  disabled={!inputValue.trim()}
                  className={`py-2 md:py-3 rounded-xl font-bold flex flex-col items-center justify-center gap-1 md:gap-2 transition-all ${
                    !inputValue.trim()
                      ? 'bg-white/5 text-[#a0a0a0] cursor-not-allowed'
                      : 'bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:scale-[1.02]'
                  }`}
                >
                  <FaVolumeUp className="text-sm md:text-xl" />
                  <span className="text-[10px] md:text-xs uppercase tracking-wider">Pronounce</span>
                </button>
              </div>

              {/* STATUS / TRANSLATION RESULT */}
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

          {/* DESKTOP SETTINGS PANEL */}
          <div className="hidden lg:flex flex-col flex-[1]">
            {settingsPanelContent}
          </div>

        </div>
      </div>

      {/* MOBILE SETTINGS MODAL (Rendered at root level of component to escape z-index constraints) */}
      <AnimatePresence>
        {showMobileSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm lg:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowMobileSettings(false);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl"
            >
              {settingsPanelContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER MODALS FOR RESULTS */}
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
