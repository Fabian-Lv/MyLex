import { motion } from 'framer-motion';
import { FaVolumeUp, FaPlay, FaStop, FaCheckCircle } from 'react-icons/fa';
import { AI_TTS_VOICES } from '../../../utils/ttsVoice';

const VOICE_FILTERS = [
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Spanish' },
  { id: 'all', label: 'All' }
];

export default function TtsVoiceSettingsCard({
  settings,
  voiceFilter,
  setVoiceFilter,
  filteredVoices,
  previewingVoiceId,
  onChangeTtsMode,
  onChangeAiVoice,
  onChangeTtsVoice,
  onPreviewAiVoice,
  onPreviewVoice
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-[#0e0c1d] border border-white/5 rounded-3xl overflow-hidden"
    >
      <div className="px-6 py-4 bg-white/5 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-[#00c3ff]"><FaVolumeUp /></span>
          <div>
            <h3 className="font-bold text-white text-sm uppercase tracking-widest">TTS Voice</h3>
            <p className="text-[11px] text-[#a0a0a0]">Preview and select your preferred pronunciation voice</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {VOICE_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setVoiceFilter(f.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                voiceFilter === f.id
                  ? 'bg-[#00c3ff] text-slate-950'
                  : 'bg-white/5 text-[#a0a0a0] hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
          <button
            type="button"
            onClick={() => onChangeTtsMode('browser')}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              settings.ttsMode !== 'ai'
                ? 'bg-[#00c3ff]/15 border-[#00c3ff] text-white'
                : 'bg-[#071320]/60 border-white/10 text-[#a0a0a0] hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">Browser Voices</span>
              {settings.ttsMode !== 'ai' && <FaCheckCircle className="text-[#00c3ff]" />}
            </div>
            <p className="text-[11px] text-[#a0a0a0] mt-1">Unlimited offline/system voices from your browser.</p>
          </button>

          <button
            type="button"
            onClick={() => onChangeTtsMode('ai')}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              settings.ttsMode === 'ai'
                ? 'bg-[#00c3ff]/15 border-[#00c3ff] text-white'
                : 'bg-[#071320]/60 border-white/10 text-[#a0a0a0] hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">AI Neural Voices</span>
              {settings.ttsMode === 'ai' && <FaCheckCircle className="text-[#00c3ff]" />}
            </div>
            <p className="text-[11px] text-[#a0a0a0] mt-1">Natural studio-quality OpenAI voices (plan daily limit applies).</p>
          </button>
        </div>

        {settings.ttsMode === 'ai' ? (
          <div className="space-y-2">
            {AI_TTS_VOICES.map((voice) => {
              const isSelected = settings.aiVoiceId === voice.id;
              const isPlaying = previewingVoiceId === `ai:${voice.id}`;
              return (
                <div
                  key={voice.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#00c3ff]/10 border-[#00c3ff]/60'
                      : 'bg-[#071320]/60 border-white/5 hover:border-white/20'
                  }`}
                >
                  <div onClick={() => onChangeAiVoice(voice.id)} className="flex-1 min-w-0 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{voice.name}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#00c3ff]/15 text-[#00c3ff]">
                        AI Neural
                      </span>
                    </div>
                    <p className="text-[11px] text-[#a0a0a0] mt-0.5">{voice.label}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPreviewAiVoice(voice.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                        isPlaying
                          ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                          : 'bg-white/5 border-white/10 text-white hover:border-[#00c3ff]/50 hover:text-[#00c3ff]'
                      }`}
                    >
                      {isPlaying ? <FaStop size={10} /> : <FaPlay size={10} />}
                      <span>{isPlaying ? 'Stop' : 'Listen'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onChangeAiVoice(voice.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#00c3ff] text-slate-950'
                          : 'bg-white/5 text-[#a0a0a0] hover:text-white border border-white/10'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Use'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <>
            <div
              onClick={() => onChangeTtsVoice('auto')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                settings.ttsVoiceId === 'auto'
                  ? 'bg-[#00c3ff]/10 border-[#00c3ff]/60'
                  : 'bg-[#071320]/60 border-white/5 hover:border-white/20'
              }`}
            >
              <div>
                <h4 className="text-sm font-bold text-white">Automatic (Recommended)</h4>
                <p className="text-xs text-[#a0a0a0]">
                  Automatically chooses the highest-quality voice matching each exercise language.
                </p>
              </div>
              {settings.ttsVoiceId === 'auto' && (
                <span className="text-[#00c3ff] flex items-center gap-1 text-xs font-black uppercase tracking-wider shrink-0">
                  <FaCheckCircle /> Selected
                </span>
              )}
            </div>

            {filteredVoices.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#a0a0a0] bg-[#071320]/50 rounded-2xl border border-white/5">
                No browser voices available for this filter. Try selecting &quot;All&quot; or ensure your browser supports Web Speech synthesis.
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                {filteredVoices.map((voice) => {
                  const vId = voice.voiceURI || voice.name;
                  const isSelected = settings.ttsVoiceId === vId;
                  const isPlaying = previewingVoiceId === vId;

                  return (
                    <div
                      key={vId}
                      className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-[#00c3ff]/10 border-[#00c3ff]/60'
                          : 'bg-[#071320]/60 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div onClick={() => onChangeTtsVoice(vId)} className="flex-1 min-w-0 cursor-pointer">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white truncate">{voice.name}</span>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-[#00c3ff]">
                            {voice.lang}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#a0a0a0] mt-0.5">
                          {voice.localService ? 'Local system voice' : 'Cloud / Online voice'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onPreviewVoice(voice)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                            isPlaying
                              ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                              : 'bg-white/5 border-white/10 text-white hover:border-[#00c3ff]/50 hover:text-[#00c3ff]'
                          }`}
                        >
                          {isPlaying ? <FaStop size={10} /> : <FaPlay size={10} />}
                          <span>{isPlaying ? 'Stop' : 'Listen'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onChangeTtsVoice(vId)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#00c3ff] text-slate-950'
                              : 'bg-white/5 text-[#a0a0a0] hover:text-white border border-white/10'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'Use'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
