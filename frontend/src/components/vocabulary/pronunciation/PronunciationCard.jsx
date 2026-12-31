import { motion } from 'framer-motion';
import { FaPlay, FaVolumeUp, FaLanguage } from 'react-icons/fa';

const PRONUNCIATION_LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'it', label: 'Italian' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'ja', label: 'Japanese' },
  { value: 'zh', label: 'Chinese' },
  { value: 'ru', label: 'Russian' },
  { value: 'ko', label: 'Korean' }
];

export default function PronunciationCard({
  inputValue,
  onChangeInput,
  audioLang,
  onChangeAudioLang,
  isPlaying,
  onPlay
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0e0c1d] border border-white/5 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#00c3ff]/5 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row gap-6">
        <div className="flex-1">
          <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-3 block">
            Text to pronounce
          </label>
          <textarea
            value={inputValue}
            onChange={(e) => onChangeInput(e.target.value)}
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
              onChange={(e) => onChangeAudioLang(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer hover:bg-white/10 transition-colors"
              style={{
                backgroundImage:
                  'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23a0a0a0\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")',
                backgroundPosition: 'right 1rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em'
              }}
            >
              {PRONUNCIATION_LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value} className="bg-[#0e0c1d]">
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={onPlay}
            disabled={!inputValue.trim() || isPlaying}
            className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all ${
              !inputValue.trim() || isPlaying
                ? 'bg-white/5 text-[#a0a0a0] cursor-not-allowed'
                : 'bg-gradient-to-r from-[#00c3ff] to-blue-600 text-white hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,195,255,0.4)]'
            }`}
          >
            {isPlaying ? (
              <>
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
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
  );
}
