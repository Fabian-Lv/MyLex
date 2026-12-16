import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaExchangeAlt, FaLanguage } from 'react-icons/fa';
import axios from 'axios';

export default function SideTranslator({ isOpen, onClose }) {
    const [sourceText, setSourceText] = useState('');
    const [translatedText, setTranslatedText] = useState('');
    const [sourceLang, setSourceLang] = useState('auto');
    const [targetLang, setTargetLang] = useState('es');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleTranslate = async () => {
        if (!sourceText.trim()) return;
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post('http://localhost:8000/api/ai/translate', {
                text: sourceText,
                source: sourceLang,
                target: targetLang
            }, { withCredentials: true });
            
            if (response.data.status) {
                setTranslatedText(response.data.translation);
            } else {
                setError(response.data.message || 'Translation failed');
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Translation error');
        } finally {
            setLoading(false);
        }
    };

    const swapLanguages = () => {
        if (sourceLang === 'auto') return;
        const temp = sourceLang;
        setSourceLang(targetLang);
        setTargetLang(temp);
        
        if (translatedText) {
            setSourceText(translatedText);
            setTranslatedText('');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 z-[100] backdrop-blur-sm lg:hidden"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-[#0e0c1d] border-l border-[#00c3ff]/20 shadow-2xl z-[150] flex flex-col pt-20 lg:pt-24"
                    >
                        <div className="flex justify-between items-center px-6 py-4 border-b border-white/5">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <FaLanguage className="text-[#00c3ff] text-xl" /> Quick Translate
                            </h2>
                            <button onClick={onClose} className="text-[#a0a0a0] hover:text-white transition-colors p-2 bg-white/5 hover:bg-white/10 rounded-lg">
                                <FaTimes />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar">
                            
                            {/* Controls */}
                            <div className="flex items-center gap-3">
                                <select 
                                    value={sourceLang}
                                    onChange={(e) => setSourceLang(e.target.value)}
                                    className="flex-1 bg-[#071320] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#00c3ff] text-xs font-bold uppercase tracking-wider"
                                >
                                    <option value="auto">Auto</option>
                                    <option value="en">English</option>
                                    <option value="es">Spanish</option>
                                    <option value="fr">French</option>
                                    <option value="de">German</option>
                                    <option value="it">Italian</option>
                                </select>
                                
                                <button 
                                    onClick={swapLanguages}
                                    disabled={sourceLang === 'auto'}
                                    className="p-3 bg-white/5 hover:bg-[#00c3ff]/10 text-[#a0a0a0] hover:text-[#00c3ff] rounded-xl transition-all disabled:opacity-30"
                                >
                                    <FaExchangeAlt />
                                </button>

                                <select 
                                    value={targetLang}
                                    onChange={(e) => setTargetLang(e.target.value)}
                                    className="flex-1 bg-[#071320] border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#00c3ff] text-xs font-bold uppercase tracking-wider"
                                >
                                    <option value="es">Spanish</option>
                                    <option value="en">English</option>
                                    <option value="fr">French</option>
                                    <option value="de">German</option>
                                    <option value="it">Italian</option>
                                </select>
                            </div>

                            {/* Source Input */}
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] font-bold text-[#a0a0a0] uppercase tracking-widest">Source Text</label>
                                <textarea
                                    value={sourceText}
                                    onChange={(e) => setSourceText(e.target.value)}
                                    placeholder="Enter text to translate..."
                                    className="w-full h-32 bg-[#071320] border border-white/10 focus:border-[#00c3ff]/50 rounded-xl p-4 text-sm text-white resize-none custom-scrollbar"
                                />
                            </div>

                            <button
                                onClick={handleTranslate}
                                disabled={loading || !sourceText.trim()}
                                className="w-full py-3 bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] font-bold uppercase tracking-wider rounded-xl hover:bg-[#00c3ff]/20 transition-all disabled:opacity-50"
                            >
                                {loading ? 'Translating...' : 'Translate'}
                            </button>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-xs font-medium">
                                    {error}
                                </div>
                            )}

                            {/* Result */}
                            {translatedText && (
                                <div className="flex flex-col gap-2 animate-fadeIn">
                                    <label className="text-[10px] font-bold text-[#a0a0a0] uppercase tracking-widest">Translation</label>
                                    <div className="w-full min-h-32 bg-gradient-to-br from-[#00c3ff]/5 to-[#00c3ff]/10 border border-[#00c3ff]/20 rounded-xl p-4">
                                        <p className="text-sm text-white whitespace-pre-wrap">{translatedText}</p>
                                    </div>
                                </div>
                            )}

                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
