import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWriting } from '../../hooks/writing/useWriting';
import { useAuth } from '../../hooks/auth/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    MdSave, MdArrowBack, MdTranslate, MdKeyboardArrowRight, 
    MdKeyboardArrowLeft, MdOutlineMenuBook, MdCheckCircle
} from 'react-icons/md';
import HowToSayModal from '../../components/modals/HowToSayModal';

export default function WritingEditor() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { currentDoc, fetchDocument, createDocument, updateDocument, howToSay, loading } = useWriting();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [targetLanguage, setTargetLanguage] = useState('en');
    
    // Guide Text
    const [showGuide, setShowGuide] = useState(false);
    const [guideText, setGuideText] = useState('');
    
    // Modals & Panels
    const [isHowToSayOpen, setIsHowToSayOpen] = useState(false);
    
    const [saveStatus, setSaveStatus] = useState('Saved');
    const [showSavedToast, setShowSavedToast] = useState(false);
    const isNew = id === 'new';

    useEffect(() => {
        if (!isNew) {
            fetchDocument(id).then(doc => {
                if (doc) {
                    setTitle(doc.title);
                    setContent(doc.content || '');
                    setTargetLanguage(doc.target_language);
                }
            });
        }
    }, [id, fetchDocument, isNew]);

    const handleSave = useCallback(async () => {
        setSaveStatus('Saving...');
        try {
            if (isNew) {
                const newDoc = await createDocument({ title: title || 'Untitled', content, target_language: targetLanguage });
                if (newDoc) {
                    navigate(`/app/writing/${newDoc.id}`, { replace: true });
                    setShowSavedToast(true);
                    setTimeout(() => setShowSavedToast(false), 3000);
                }
            } else {
                await updateDocument(id, { title, content, target_language: targetLanguage });
                setSaveStatus('Saved');
                setShowSavedToast(true);
                setTimeout(() => setShowSavedToast(false), 3000);
            }
        } catch (error) {
            setSaveStatus('Error saving');
        }
        setTimeout(() => { if(saveStatus === 'Saving...') setSaveStatus('Saved')}, 2000);
    }, [isNew, id, title, content, targetLanguage, createDocument, updateDocument, navigate, saveStatus]);

    // Auto-save debounced
    useEffect(() => {
        if (loading || isNew) return;
        const timeout = setTimeout(() => {
            if (currentDoc && (currentDoc.title !== title || currentDoc.content !== content)) {
                handleSave();
            }
        }, 3000);
        return () => clearTimeout(timeout);
    }, [title, content, currentDoc, loading, isNew, handleSave]);

    const handleInsertPhrase = (phrase) => {
        setContent(prev => prev + (prev.endsWith(' ') || prev.length === 0 ? '' : ' ') + phrase);
    };

    if (loading && !currentDoc && !isNew) {
        return <div className="min-h-screen bg-[#071320] flex justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00c3ff]"></div>
        </div>;
    }

    return (
        <div className="min-h-screen bg-[#071320] text-white flex flex-col relative overflow-hidden">
            {/* Header */}
            <header className="flex items-center justify-between px-4 py-3 bg-[#0e0c1d] border-b border-[#00c3ff]/20 z-10">
                <div className="flex items-center gap-4 flex-1">
                    <button
                        onClick={() => navigate('/app/writing')}
                        className="text-[#a0a0a0] hover:text-[#00c3ff] transition-colors p-2 bg-white/5 rounded-lg"
                    >
                        <MdArrowBack size={20} />
                    </button>
                    <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Untitled Document"
                        className="bg-transparent border-none text-lg font-bold text-white focus:outline-none focus:ring-0 placeholder:text-white/30 w-full max-w-sm"
                    />
                    <span className="text-xs text-[#a0a0a0] hidden md:block">{saveStatus}</span>
                </div>

                <div className="flex items-center gap-2 md:gap-4">
                    <select
                        value={targetLanguage}
                        onChange={(e) => setTargetLanguage(e.target.value)}
                        className="bg-[#071320] border border-white/10 rounded-lg p-1.5 md:p-2 text-white focus:outline-none focus:border-[#00c3ff] text-xs font-bold"
                    >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="it">Italian</option>
                    </select>

                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-[#00c3ff] text-white rounded-lg font-bold hover:bg-[#00c3ff]/80 transition-colors shadow-[0_0_10px_rgba(0,195,255,0.3)] text-sm"
                    >
                        <MdSave size={18} /> <span className="hidden md:inline">Save</span>
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden relative">
                
                {/* Tools Sidebar (Left) */}
                <div className="w-16 md:w-20 bg-[#0e0c1d]/80 border-r border-[#00c3ff]/20 flex flex-col items-center py-6 gap-6 z-10">
                    <div className="group relative">
                        <button
                            onClick={() => setIsHowToSayOpen(true)}
                            className="p-3 bg-[#00c3ff]/10 hover:bg-[#00c3ff]/20 text-[#00c3ff] rounded-xl border border-[#00c3ff]/30 transition-all shadow-[0_0_15px_rgba(0,195,255,0.2)]"
                        >
                            <MdTranslate size={24} />
                        </button>
                        <span className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-[#071320] text-xs font-bold border border-[#00c3ff]/30 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            How to say?
                        </span>
                    </div>

                    <div className="group relative">
                        <button
                            onClick={() => setShowGuide(!showGuide)}
                            className={`p-3 rounded-xl border transition-all ${showGuide ? 'bg-[#00c3ff]/20 text-[#00c3ff] border-[#00c3ff]/50' : 'bg-white/5 hover:bg-white/10 text-[#a0a0a0] hover:text-white border-transparent'}`}
                        >
                            <MdOutlineMenuBook size={24} />
                        </button>
                        <span className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-[#071320] text-xs font-bold border border-[#00c3ff]/30 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            Toggle Guide Text
                        </span>
                    </div>
                </div>

                {/* Editor Area */}
                <div className={`flex-1 flex flex-col md:flex-row gap-4 overflow-y-auto bg-[#071320] p-4 md:p-8 custom-scrollbar ${showGuide ? 'items-stretch justify-center' : 'items-start justify-center'}`}>
                    
                    {showGuide && (
                        <div className="w-full md:w-1/2 max-w-2xl bg-[#0e0c1d] border border-white/10 shadow-2xl rounded-2xl overflow-hidden flex flex-col min-h-[50vh] md:min-h-full transition-all">
                            <div className="px-4 py-2 bg-[#00c3ff]/5 border-b border-white/10 text-xs font-bold text-[#00c3ff] uppercase tracking-wider flex justify-between items-center">
                                <span>Guide Text (Optional)</span>
                            </div>
                            <textarea
                                value={guideText}
                                onChange={(e) => setGuideText(e.target.value)}
                                placeholder="Paste the text you want to translate or use as a guide here..."
                                className="flex-1 w-full p-6 bg-transparent border-none text-[#a0a0a0] focus:outline-none focus:ring-0 resize-none font-sans text-sm md:text-base leading-relaxed custom-scrollbar"
                            />
                        </div>
                    )}

                    <div className={`w-full ${showGuide ? 'md:w-1/2 max-w-2xl' : 'max-w-3xl'} bg-[#0e0c1d] border border-white/10 shadow-2xl rounded-2xl overflow-hidden flex flex-col min-h-[50vh] md:min-h-full transition-all`}>
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Start writing in Markdown..."
                                className="flex-1 w-full h-full p-6 md:p-10 bg-transparent border-none text-white focus:outline-none focus:ring-0 resize-none font-mono text-sm md:text-base leading-relaxed placeholder:text-white/20 custom-scrollbar"
                            />
                    </div>
                </div>

            </div>

            {/* Modals & Drawers */}
            <HowToSayModal 
                isOpen={isHowToSayOpen} 
                onClose={() => setIsHowToSayOpen(false)} 
                onInsert={handleInsertPhrase}
                howToSayFunc={howToSay}
                userAiLanguage={user?.profile?.ai_language || 'es'}
            />

            {/* Saved Notification Toast */}
            <AnimatePresence>
                {showSavedToast && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#00c3ff] text-[#071320] px-5 py-2.5 rounded-full font-bold shadow-[0_0_20px_rgba(0,195,255,0.4)] flex items-center gap-2"
                    >
                        <MdCheckCircle size={20} />
                        <span>Saved successfully!</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
