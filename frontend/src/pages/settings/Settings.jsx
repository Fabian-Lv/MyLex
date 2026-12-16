import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  FaCog, FaUser, FaShieldAlt, FaSignOutAlt, FaChevronRight,
  FaVolumeUp, FaPlay, FaStop, FaCheckCircle, FaDownload, FaTrashAlt, FaExclamationTriangle
} from 'react-icons/fa';
import { useSettings } from '../../hooks/settings/useSettings';
import { AI_TTS_VOICES } from '../../utils/ttsVoice';

export default function Settings() {
  const {
    user,
    navigate,
    settings,
    availableVoices,
    previewingVoiceId,
    exportingData,
    deletingAccount,
    handleLanguageChange,
    handleTtsVoiceChange,
    handleTtsModeChange,
    handleAiVoiceChange,
    handlePreviewVoice,
    handlePreviewAiVoice,
    handleExportData,
    handleDeleteAccount,
    handleLogout,
  } = useSettings();

  const [voiceFilter, setVoiceFilter] = useState('en');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const filteredVoices = useMemo(() => {
    if (!availableVoices || availableVoices.length === 0) return [];
    if (voiceFilter === 'all') return availableVoices;
    return availableVoices.filter((v) =>
      (v.lang || '').toLowerCase().replace('_', '-').startsWith(voiceFilter)
    );
  }, [availableVoices, voiceFilter]);

  const sections = [
    {
      title: 'Preferences',
      icon: <FaCog />,
      items: [
        { label: 'AI Responses Language', desc: 'Set the target language for definitions and grammar', type: 'select', value: settings.language, action: handleLanguageChange },
      ]
    },
    {
      title: 'Legal',
      icon: <FaShieldAlt />,
      items: [
        { label: 'Privacy Policy', desc: 'Data controller details, GDPR legal basis, AI & voice handling', action: () => navigate('/privacy') },
        { label: 'Terms of Service & Fair Use', desc: 'Usage rules, subscription billing, refunds & Fair Use Policy', action: () => navigate('/terms') },
        { label: 'Cookies & Local Storage Policy', desc: 'Essential session cookies and saved browser preferences', action: () => navigate('/cookies') },
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 pb-20 pt-10">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00c3ff] to-[#0080ff] flex items-center justify-center text-black shadow-lg shadow-[#00c3ff]/20">
          <FaCog size={32} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">Settings</h1>
          <p className="text-[#a0a0a0] font-medium">Manage your app experience</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Settings Column */}
        <div className="md:col-span-2 space-y-8">
          {sections.map((section, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-[#0e0c1d] border border-white/5 rounded-3xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-white/5 border-b border-white/5 flex items-center gap-3">
                <span className="text-[#00c3ff]">{section.icon}</span>
                <h3 className="font-bold text-white text-sm uppercase tracking-widest">{section.title}</h3>
              </div>
              <div className="p-2">
                {section.items.map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group"
                  >
                    <div>
                      <h4 className="text-white font-bold">{item.label}</h4>
                      <p className="text-xs text-[#a0a0a0]">{item.desc}</p>
                    </div>

                    {item.type === 'select' ? (
                      <select
                        value={item.value}
                        onChange={(e) => item.action(e.target.value)}
                        className="bg-[#1a182c] border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-[#00c3ff]/50"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                      </select>
                    ) : (
                      <button onClick={item.action} className="text-[#a0a0a0] group-hover:text-white group-hover:translate-x-1 transition-all cursor-pointer">
                        <FaChevronRight />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}

          {/* TTS Voice Selection & Live Preview Card */}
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
                {[
                  { id: 'en', label: 'English' },
                  { id: 'es', label: 'Spanish' },
                  { id: 'all', label: 'All' }
                ].map((f) => (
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
              {/* Voice Engine Switcher: Browser vs AI Neural */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                <button
                  type="button"
                  onClick={() => handleTtsModeChange('browser')}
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
                  onClick={() => handleTtsModeChange('ai')}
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
                        <div onClick={() => handleAiVoiceChange(voice.id)} className="flex-1 min-w-0 cursor-pointer">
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
                            onClick={() => handlePreviewAiVoice(voice.id)}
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
                            onClick={() => handleAiVoiceChange(voice.id)}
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
                  {/* Automatic Default Option */}
              <div
                onClick={() => handleTtsVoiceChange('auto')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  settings.ttsVoiceId === 'auto'
                    ? 'bg-[#00c3ff]/10 border-[#00c3ff]/60'
                    : 'bg-[#071320]/60 border-white/5 hover:border-white/20'
                }`}
              >
                <div>
                  <h4 className="text-sm font-bold text-white">Automatic (Recommended)</h4>
                  <p className="text-xs text-[#a0a0a0]">Automatically chooses the highest-quality voice matching each exercise language.</p>
                </div>
                {settings.ttsVoiceId === 'auto' && (
                  <span className="text-[#00c3ff] flex items-center gap-1 text-xs font-black uppercase tracking-wider shrink-0">
                    <FaCheckCircle /> Selected
                  </span>
                )}
              </div>

              {/* Voices List */}
              {filteredVoices.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#a0a0a0] bg-[#071320]/50 rounded-2xl border border-white/5">
                  No browser voices available for this filter. Try selecting "All" or ensure your browser supports Web Speech synthesis.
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
                        <div
                          onClick={() => handleTtsVoiceChange(vId)}
                          className="flex-1 min-w-0 cursor-pointer"
                        >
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
                            onClick={() => handlePreviewVoice(voice)}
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
                            onClick={() => handleTtsVoiceChange(vId)}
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

          {/* GDPR Data Portability & Account Deletion Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[#0e0c1d] border border-white/5 rounded-3xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-white/5 border-b border-white/5 flex items-center gap-3">
              <span className="text-[#00c3ff]"><FaShieldAlt /></span>
              <div>
                <h3 className="font-bold text-white text-sm uppercase tracking-widest">Data &amp; Account Privacy</h3>
                <p className="text-[11px] text-[#a0a0a0]">Exercise your data portability and erasure rights directly</p>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#071320]/60 border border-white/5">
                <div>
                  <h4 className="text-white font-bold text-sm">Export My Data</h4>
                  <p className="text-xs text-[#a0a0a0]">Download your profile, lists, vocabulary, stats, and error logs in JSON.</p>
                </div>
                <button
                  type="button"
                  disabled={exportingData}
                  onClick={handleExportData}
                  className="px-4 py-2.5 rounded-xl bg-[#00c3ff]/15 border border-[#00c3ff]/40 text-[#00c3ff] hover:bg-[#00c3ff]/25 text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <FaDownload />
                  <span>{exportingData ? 'Exporting...' : 'Download JSON'}</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-rose-950/20 border border-rose-500/25">
                <div>
                  <h4 className="text-rose-200 font-bold text-sm">Delete Account Permanently</h4>
                  <p className="text-xs text-rose-300/75">Erase your account, active subscription, lists, and all learning data permanently.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteConfirmText('');
                    setShowDeleteModal(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500 hover:text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0 transition-all"
                >
                  <FaTrashAlt />
                  <span>Delete Account</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Info Column */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-[#00c3ff]/10 to-[#0080ff]/10 border border-[#00c3ff]/20 rounded-3xl p-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 overflow-hidden">
              {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <FaUser size={40} className="text-[#00c3ff]" />}
            </div>
            <h3 className="text-white font-black">{user?.username || 'My Profile'}</h3>
            <p className="text-xs text-[#a0a0a0] mb-6">{user?.email}</p>
            <button
              onClick={() => navigate('/app/profile')}
              className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-bold hover:bg-white/10 transition-all"
            >
              View Profile
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="w-full p-4 rounded-3xl bg-white/5 border border-white/20 text-white flex items-center justify-center gap-3 font-black hover:bg-white hover:text-black transition-all shadow-lg hover:shadow-white/20"
          >
            <FaSignOutAlt /> LOG OUT
          </button>

          <div className="p-6 text-center">
            <p className="text-[10px] text-[#a0a0a0] uppercase tracking-widest font-black mb-2">MyLex App</p>
            <p className="text-[10px] text-[#a0a0a0]">Version 1.2.0 • 2026 Build</p>
          </div>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
          <div className="bg-[#0e0c1d] border border-rose-500/40 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center shrink-0">
                <FaExclamationTriangle size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Delete Account Permanently</h3>
                <p className="text-xs text-rose-300">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              All your vocabulary lists, statistics, error history, writing documents, and any active subscription will be permanently deleted. Type <strong className="text-white">DELETE</strong> below to confirm.
            </p>

            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE to confirm"
              className="w-full bg-[#071320] border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:border-rose-500 outline-none"
            />

            <div className="flex gap-3">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingAccount || deleteConfirmText !== 'DELETE'}
                onClick={handleDeleteAccount}
                className="flex-1 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-black uppercase tracking-wider disabled:opacity-40 cursor-pointer"
              >
                {deletingAccount ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
