import React from 'react';
import { motion } from 'framer-motion';
import { FaPlay, FaVolumeUp, FaLanguage } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { GrPrevious } from 'react-icons/gr';
import { usePronunciation } from '../../hooks/vocabulary/usePronunciation';

export default function Pronunciation() {
  const navigate = useNavigate();
  const {
    inputValue,
    setInputValue,
    audioLang,
    setAudioLang,
    isPlaying,
    handleVoice
  } = usePronunciation();

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-12">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full"></div>

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
        <div className="flex w-full md:w-auto justify-between items-center">
          <button
            onClick={() => navigate('/app/dashboard')}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Dashboard
          </button>
        </div>

        <h1 className="text-xl md:text-2xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] flex items-center gap-2">
          Exact <span className="text-[#00c3ff]">Pronunciation</span>
        </h1>
        <div className="w-24 hidden md:block" />
      </header>

      <div className="w-full max-w-4xl mx-auto px-4 md:px-12 py-4 md:py-10 relative z-10 animate-fadeIn">
        <div className="text-center mb-10">
          <p className="text-[#a0a0a0] text-sm md:text-base max-w-2xl mx-auto font-medium">
            Type any word or phrase and hear its exact pronunciation in the language of your choice.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0e0c1d] border border-white/5 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden"
        >
          {/* Background glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#00c3ff]/5 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/5 rounded-full blur-[80px] pointer-events-none"></div>

          <div className="relative z-10 flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-3 block">
                Text to pronounce
              </label>
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Enter a word, phrase, or paragraph..."
                className="w-full h-40 md:h-56 bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-lg md:text-xl focus:border-[#00c3ff]/50 outline-none resize-none transition-colors"
              />
            </div>

            <div className="w-full md:w-72 flex flex-col gap-6">
              <div>
                <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-3 flex items-center gap-2">
                  <FaLanguage size={16} /> Audio Language
                </label>
                <select
                  value={audioLang}
                  onChange={(e) => setAudioLang(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer hover:bg-white/10 transition-colors"
                  style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23a0a0a0\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundPosition: 'right 1rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                >
                  <option value="en" className="bg-[#0e0c1d]">English</option>
                  <option value="es" className="bg-[#0e0c1d]">Spanish</option>
                  <option value="fr" className="bg-[#0e0c1d]">French</option>
                  <option value="de" className="bg-[#0e0c1d]">German</option>
                  <option value="it" className="bg-[#0e0c1d]">Italian</option>
                  <option value="pt" className="bg-[#0e0c1d]">Portuguese</option>
                  <option value="ja" className="bg-[#0e0c1d]">Japanese</option>
                  <option value="zh" className="bg-[#0e0c1d]">Chinese</option>
                  <option value="ru" className="bg-[#0e0c1d]">Russian</option>
                  <option value="ko" className="bg-[#0e0c1d]">Korean</option>
                </select>
              </div>

              <button
                onClick={handleVoice}
                disabled={!inputValue.trim() || isPlaying}
                className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all ${!inputValue.trim() || isPlaying
                    ? 'bg-white/5 text-[#a0a0a0] cursor-not-allowed'
                    : 'bg-gradient-to-r from-[#00c3ff] to-blue-600 text-white hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,195,255,0.4)]'
                  }`}
              >
                {isPlaying ? (
                  <>
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="animate-pulse">Playing...</span>
                  </>
                ) : (
                  <>
                    <FaPlay /> Listen
                  </>
                )}
              </button>

              <div className="mt-auto bg-[#00c3ff]/5 border border-[#00c3ff]/20 rounded-2xl p-4 flex items-start gap-3">
                <FaVolumeUp className="text-[#00c3ff] mt-1 flex-shrink-0" size={20} />
                <p className="text-xs text-[#a0a0a0] leading-relaxed">
                  Make sure your volume is on. Voice quality depends on the browser and operating system used.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
