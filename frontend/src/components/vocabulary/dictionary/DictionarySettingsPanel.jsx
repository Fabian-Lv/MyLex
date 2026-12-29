import { FaVolumeUp, FaLanguage, FaCogs, FaTimes } from 'react-icons/fa';
import { RiRobot3Fill } from 'react-icons/ri';

const DICTIONARY_LANGUAGES = [
  { code: 'auto', name: 'Detect' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ru', name: 'Russian' },
  { code: 'ko', name: 'Korean' }
];

export default function DictionarySettingsPanel({
  showMobileClose,
  onCloseMobile,
  useAI,
  onToggleAI,
  useAIContext,
  onToggleAIContext,
  sourceLang,
  onChangeSourceLang,
  targetLang,
  onChangeTargetLang,
  audioLang,
  onChangeAudioLang,
  phoneticsStyle,
  onChangePhoneticsStyle,
  inputValue,
  isLoading,
  onGetPronunciation,
  pronunciationResult
}) {
  return (
    <div className="bg-[#0e0c1d] border border-white/5 rounded-3xl p-6 shadow-2xl relative flex flex-col gap-6 w-full h-full">
      {showMobileClose && (
        <button
          onClick={onCloseMobile}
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
        <div className="flex flex-col gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold text-[#ccc]">AI Mode</span>
            <button
              onClick={onToggleAI}
              className={`border-none rounded-full px-4 py-1.5 cursor-pointer font-bold text-xs transition-colors flex items-center gap-2 ${
                useAI ? 'bg-[#00c3ff] text-black' : 'bg-[#444] text-white'
              }`}
            >
              <RiRobot3Fill /> {useAI ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className={`flex justify-between items-center ${!useAI ? 'opacity-50' : ''}`}>
            <span className="text-sm font-bold text-[#ccc]">AI Context Input</span>
            <button
              onClick={onToggleAIContext}
              disabled={!useAI}
              title={!useAI ? 'Enable AI Mode to use context' : 'Provide a paragraph to get context-aware definitions'}
              className={`border-none rounded-full px-4 py-1.5 font-bold text-xs transition-colors flex items-center gap-2 ${
                !useAI
                  ? 'bg-white/5 text-[#a0a0a0] cursor-not-allowed'
                  : useAIContext
                  ? 'bg-[#00c3ff] text-black cursor-pointer'
                  : 'bg-[#444] text-white cursor-pointer'
              }`}
            >
              {useAIContext && useAI ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest flex items-center gap-2">
            <FaLanguage size={14} /> Translation Languages
          </label>
          <div className="flex items-center gap-2">
            <select
              value={sourceLang}
              onChange={(e) => onChangeSourceLang(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer"
            >
              {DICTIONARY_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#0e0c1d]">
                  {l.name}
                </option>
              ))}
            </select>
            <span className="text-[#a0a0a0]">➜</span>
            <select
              value={targetLang}
              onChange={(e) => onChangeTargetLang(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer"
            >
              {DICTIONARY_LANGUAGES.filter((l) => l.code !== 'auto').map((l) => (
                <option key={l.code} value={l.code} className="bg-[#0e0c1d]">
                  {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest flex items-center gap-2">
            <FaVolumeUp size={14} /> Audio Language
          </label>
          <select
            value={audioLang}
            onChange={(e) => onChangeAudioLang(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer"
          >
            {DICTIONARY_LANGUAGES.filter((l) => l.code !== 'auto').map((l) => (
              <option key={l.code} value={l.code} className="bg-[#0e0c1d]">
                {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-3 mt-4 border-t border-white/10 pt-4">
          <label className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest">
            Pronunciation Help
          </label>
          <select
            value={phoneticsStyle}
            onChange={(e) => onChangePhoneticsStyle(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-[#00c3ff]/50 outline-none appearance-none cursor-pointer"
          >
            <option value="native" className="bg-[#0e0c1d]">Native Phonetics</option>
            <option value="ipa" className="bg-[#0e0c1d]">Universal (IPA)</option>
          </select>
          <button
            onClick={onGetPronunciation}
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
}
