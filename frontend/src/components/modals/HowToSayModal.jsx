import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaRobot, FaMagic, FaCheck, FaLanguage } from 'react-icons/fa';

export default function HowToSayModal({ isOpen, onClose, onInsert, howToSayFunc, userAiLanguage }) {
    const [phrase, setPhrase] = useState('');
    const [sourceLanguage, setSourceLanguage] = useState('es');
    const [targetLanguage, setTargetLanguage] = useState('en');
    const [useAi, setUseAi] = useState(true);
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState(null);

    const handleTranslate = async () => {
        if (!phrase.trim()) return;
        setLoading(true);
        setError(null);
        try {
            const data = await howToSayFunc(phrase, sourceLanguage, targetLanguage, useAi);
            if (data.status) {
                setResults(data.variations);
            } else {
                setError(data.message || 'Error occurred');
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to fetch AI translations');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="bg-[#0e0c1d] border border-[#00c3ff]/30 w-full max-w-2xl rounded-3xl shadow-[0_0_50px_rgba(0,195,255,0.15)] overflow-hidden flex flex-col max-h-[90vh]"
                >
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-[#00c3ff]/20 flex justify-between items-center bg-[#00c3ff]/5">
                        <h2 className="text-xl font-black text-white flex items-center gap-2">

                            How to say?
                        </h2>
                        <button onClick={onClose} className="text-[#a0a0a0] hover:text-white transition-colors p-2 bg-white/5 hover:bg-white/10 rounded-full">
                            <FaTimes />
                        </button>
                    </div>

                    <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-[#a0a0a0] uppercase tracking-wider mb-2 flex items-center gap-2">
                                    <FaLanguage /> Source
                                </label>
                                <select
                                    value={sourceLanguage}
                                    onChange={(e) => setSourceLanguage(e.target.value)}
                                    className="w-full bg-[#071320] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[#00c3ff] text-sm font-medium"
                                >
                                    <option value="es">Spanish</option>
                                    <option value="en">English</option>
                                    <option value="fr">French</option>
                                    <option value="de">German</option>
                                    <option value="it">Italian</option>
                                </select>
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-[#a0a0a0] uppercase tracking-wider mb-2 flex items-center gap-2">
                                    <FaLanguage /> Target
                                </label>
                                <select
                                    value={targetLanguage}
                                    onChange={(e) => setTargetLanguage(e.target.value)}
                                    className="w-full bg-[#071320] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[#00c3ff] text-sm font-medium"
                                >
                                    <option value="en">English</option>
                                    <option value="es">Spanish</option>
                                    <option value="fr">French</option>
                                    <option value="de">German</option>
                                    <option value="it">Italian</option>
                                </select>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-xs font-bold text-[#a0a0a0] uppercase tracking-wider mb-2">
                                Phrase to translate
                            </label>
                            <textarea
                                value={phrase}
                                onChange={(e) => setPhrase(e.target.value)}
                                placeholder="E.g. I would like to go to the movies today"
                                className="w-full bg-[#071320] border border-white/10 focus:border-[#00c3ff]/50 rounded-xl p-4 text-white resize-none h-24 placeholder:text-white/20 transition-colors"
                            />
                        </div>

                        <div className="flex items-center justify-between mb-6">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className={`w-10 h-6 rounded-full transition-colors relative flex items-center ${useAi ? 'bg-[#00c3ff]' : 'bg-white/20'}`}>
                                    <input
                                        type="checkbox"
                                        className="sr-only"
                                        checked={useAi}
                                        onChange={(e) => setUseAi(e.target.checked)}
                                    />
                                    <div className={`w-4 h-4 bg-white rounded-full absolute transition-transform ${useAi ? 'translate-x-5' : 'translate-x-1'}`}></div>
                                </div>
                                <span className={`text-sm font-bold transition-colors flex items-center gap-2 ${useAi ? 'text-[#00c3ff]' : 'text-[#a0a0a0]'}`}>
                                    <FaRobot /> AI Variations (Consumes limits)
                                </span>
                            </label>

                            <button
                                onClick={handleTranslate}
                                disabled={loading || !phrase.trim()}
                                className="px-6 py-3 bg-[#00c3ff] text-white rounded-xl font-bold hover:shadow-[0_0_20px_rgba(0,195,255,0.4)] hover:bg-[#00c3ff]/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                            >
                                {loading ? 'Thinking...' : 'Translate'}
                            </button>
                        </div>

                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-sm mb-6 font-medium">
                                {error}
                            </div>
                        )}

                        {results && (
                            <div className="space-y-4 animate-fadeIn">
                                <h3 className="text-sm font-bold text-[#a0a0a0] uppercase tracking-wider mb-2">Options</h3>
                                {results.map((res, idx) => (
                                    <div key={idx} className="bg-[#071320]/80 border border-white/10 rounded-xl p-4 hover:border-[#00c3ff]/50 transition-colors group">
                                        <div className="flex justify-between items-start mb-2 gap-4">
                                            <div>
                                                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 bg-[#00c3ff]/10 text-[#00c3ff] rounded border border-[#00c3ff]/20">
                                                    {res.nuance}
                                                </span>
                                                <p className="text-lg font-bold text-white mt-2 group-hover:text-[#00c3ff] transition-colors">{res.translation}</p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    onInsert(res.translation);
                                                    onClose();
                                                }}
                                                className="shrink-0 flex items-center justify-center p-3 bg-white/5 hover:bg-[#00c3ff]/20 text-[#a0a0a0] hover:text-[#00c3ff] border border-transparent hover:border-[#00c3ff]/30 rounded-xl transition-all"
                                                title="Insert into document"
                                            >
                                                <FaCheck />
                                            </button>
                                        </div>
                                        {res.explanation && (
                                            <p className="text-sm text-[#a0a0a0] mb-2">{res.explanation}</p>
                                        )}
                                        {res.example && (
                                            <div className="mt-3 p-3 bg-[#0e0c1d] rounded-lg border border-white/5">
                                                <p className="text-xs text-[#808080] font-mono italic">"{res.example}"</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
