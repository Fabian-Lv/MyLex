import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGrammar } from '../../hooks/grammar/useGrammar';
import { useAuth } from '../../hooks/auth/useAuth';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import { MdNotStarted, MdLock } from 'react-icons/md';
import { GrPrevious } from 'react-icons/gr';
import { FaExclamationTriangle, FaPlay } from 'react-icons/fa';
import { motion } from 'framer-motion';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import aiSvg from '../../assets/icons/AI.svg';

export default function GrammarMenu() {
    const navigate = useNavigate();
    const location = useLocation();
    const {
        lists,
        topics,
        loadingTopics,
        selectedLanguage,
        setSelectedLanguage,
        selectedTopicIds,
        setSelectedTopicIds,
        toggleTopicId,
        selectedListIds,
        toggleListId,
        selectedMode,
        setSelectedMode
    } = useGrammar();

    useEffect(() => {
        const preselectedTopicId = location.state?.preselectedTopicId;
        if (preselectedTopicId) {
            setSelectedTopicIds([preselectedTopicId]);
            if (location.state?.selectedLanguage) {
                setSelectedLanguage(location.state.selectedLanguage);
            }
            if (location.state?.selectedMode) {
                setSelectedMode(location.state.selectedMode);
            }
        }
    }, [location.state]);

    const { user } = useAuth();
    const aiLimit = user?.subscription_tier === 'premium' ? 'Unlimited' : user?.subscription_tier === 'pro' ? '50/day' : '10/day';

    const [menuTab, setMenuTab] = useState('setup');
    const [errorLogs, setErrorLogs] = useState([]);
    const [loadingErrors, setLoadingErrors] = useState(false);

    useEffect(() => {
        loadGrammarErrors();
    }, []);

    const loadGrammarErrors = async () => {
        try {
            setLoadingErrors(true);
            const logs = await adaptiveAiService.getErrorLogs('grammar_practice', 50);
            setErrorLogs(logs || []);
        } catch (err) {
            console.error('Failed to load grammar practice error logs:', err);
        } finally {
            setLoadingErrors(false);
        }
    };

    const handleStart = () => {
        if (selectedTopicIds.length === 0) return;
        navigate('/app/grammar/practice', { state: { selectedListIds: selectedListIds || [], selectedTopicIds, selectedLanguage, selectedMode } });
    };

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
                    Grammar <span className="text-[#00c3ff]">Practice</span>
                </h1>
                <div className="w-24 hidden md:block" />
            </header>

            <div className="w-full max-w-4xl mx-auto px-4 md:px-12 py-4 md:py-10 relative z-10">
                {/* Grammar Roadmap Featured Banner */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-8 p-6 rounded-[28px] bg-gradient-to-r from-[#0b1e36] via-[#071320] to-[#0d2238] border border-[#00c3ff]/40 shadow-[0_0_25px_rgba(0,195,255,0.15)] flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                    <div className="space-y-1 text-center sm:text-left">
                        <div className="flex items-center justify-center sm:justify-start gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#00c3ff]/20 text-[#00c3ff] text-[11px] font-extrabold uppercase tracking-wider border border-[#00c3ff]/40">
                                Official Curriculum
                            </span>
                            <span className="text-xs text-slate-400 font-semibold">11 Pillars · A1 to C2</span>
                        </div>
                        <h2 className="text-xl md:text-2xl font-extrabold text-white">
                            Grammar <span className="text-[#00c3ff]">Roadmap</span>
                        </h2>
                        <p className="text-xs md:text-sm text-gray-300 max-w-lg">
                            Master theory, practice without penalty, and unlock adaptive sessions where errors are tracked using spaced repetition.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate('/app/grammar/roadmap')}
                        className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs md:text-sm uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.3)] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                        <span>Explore Roadmap</span>
                        <MdNotStarted className="text-lg" />
                    </button>
                </motion.div>

                {/* Section Switcher Tabs */}
                <div className="flex items-center justify-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl max-w-md mx-auto mb-8">
                    <button
                        onClick={() => setMenuTab('setup')}
                        className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            menuTab === 'setup'
                                ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        <FaPlay className="text-[10px]" />
                        <span>Practice Setup</span>
                    </button>

                    <button
                        onClick={() => {
                            setMenuTab('errors');
                            loadGrammarErrors();
                        }}
                        className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            menuTab === 'errors'
                                ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                                : 'text-slate-400 hover:text-[#00c3ff]'
                        }`}
                    >
                        <FaExclamationTriangle className="text-[11px]" />
                        <span>My Errors ({errorLogs.length})</span>
                    </button>
                </div>

                {menuTab === 'errors' ? (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <ErrorReviewPanel
                            title="Recorded Grammar Practice Mistakes"
                            subtitle="Mistakes saved during Grammar Practice sessions across topics and lists."
                            errors={errorLogs}
                            loading={loadingErrors}
                            emptyTitle="No recorded errors yet"
                            emptyMessage="Start a grammar practice session and any mistakes will appear here."
                            getPrompt={(log) =>
                                log.exercise_data?.context_sentence ||
                                (log.exercise_data?.sentence_parts ? log.exercise_data.sentence_parts.join(' ___ ') : null) ||
                                log.word_name ||
                                `Exercise #${log.id}`
                            }
                            getCategory={(log) => log.error_category}
                            getItemLabel={(log) => log.exercise_data?.dynamic?.replace(/_/g, ' ')}
                        />
                    </motion.div>
                ) : (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center gap-6 mt-4"
                >
                    <div className="bg-[#0e0c1d]/60 backdrop-blur-[20px] border border-[#00c3ff]/20 rounded-[30px] p-6 md:p-8 w-full shadow-2xl">

                        {/* 1. Language Selection */}
                        <div className="mb-8">
                            <h3 className="text-sm uppercase tracking-widest text-[#a0a0a0] font-bold mb-3">1. Language</h3>
                            <select
                                value={selectedLanguage}
                                onChange={(e) => setSelectedLanguage(e.target.value)}
                                className="w-full md:w-1/2 bg-[#071320] border border-[#00c3ff]/30 rounded-xl p-3 text-white focus:outline-none focus:border-[#00c3ff]"
                            >
                                <option value="en">English</option>
                            </select>
                        </div>

                        {/* 2. Topic Selection */}
                        <div className="mb-8">
                            <h3 className="text-sm uppercase tracking-widest text-[#a0a0a0] font-bold mb-3 flex items-center justify-between">
                                2. Grammar Topic
                                {loadingTopics && <span className="text-[10px] text-[#00c3ff]">Loading...</span>}
                            </h3>
                            <div className="flex flex-wrap gap-3">
                                {topics.map(topic => (
                                    <button
                                        key={topic.id}
                                        onClick={() => toggleTopicId(topic.id)}
                                        className={`px-4 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all border ${selectedTopicIds.includes(topic.id)
                                            ? 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff] shadow-[0_0_15px_rgba(0,195,255,0.3)]'
                                            : 'bg-[#071320] border-[#00c3ff]/20 text-[#a0a0a0] hover:border-[#00c3ff]/50 hover:text-white'
                                            }`}
                                    >
                                        {topic.title}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 3. List Selection */}
                        <div className="mb-8">
                            <h3 className="text-sm uppercase tracking-widest text-[#a0a0a0] font-bold mb-3 flex items-center justify-between">
                                <span>3. Vocabulary List <span className="text-xs text-[#00c3ff]/70 normal-case">(Optional - general bank used if none selected)</span></span>
                            </h3>
                            {lists.length === 0 ? (
                                <p className="text-[#a0a0a0] italic text-sm">No lists found. Go add some words first, or continue without lists to use predefined exercises.</p>
                            ) : (
                                <div className="flex flex-wrap gap-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                    {lists.map(list => (
                                        <button
                                            key={list.id}
                                            onClick={() => toggleListId(list.id)}
                                            className={`px-4 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all border ${selectedListIds.includes(list.id)
                                                ? 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff] shadow-[0_0_15px_rgba(0,195,255,0.3)]'
                                                : 'bg-[#071320] border-[#00c3ff]/20 text-[#a0a0a0] hover:border-[#00c3ff]/50 hover:text-white'
                                                }`}
                                        >
                                            {list.name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* 4. Mode Selection */}
                        <div className="mb-10">
                            <h3 className="text-sm uppercase tracking-widest text-[#a0a0a0] font-bold mb-3">4. Practice Mode</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div
                                    onClick={() => setSelectedMode('no_ai')}
                                    className={`p-5 rounded-[20px] border cursor-pointer transition-all ${selectedMode === 'no_ai'
                                        ? 'bg-[#00c3ff]/10 border-[#00c3ff] shadow-[0_0_20px_rgba(0,195,255,0.2)]'
                                        : 'bg-[#071320]/80 border-[#00c3ff]/20 hover:border-[#00c3ff]/50'}`}
                                >
                                    <h4 className={`text-lg font-bold mb-1 ${selectedMode === 'no_ai' ? 'text-[#00c3ff]' : 'text-white'}`}>Standard Mode</h4>
                                    <p className="text-xs text-[#a0a0a0]">Traditional practice based on your vocabulary (limited) and predefined exercises.</p>
                                </div>

                                <div
                                    onClick={() => setSelectedMode('ai')}
                                    className={`p-5 rounded-[20px] border cursor-pointer transition-all relative overflow-hidden ${selectedMode === 'ai'
                                        ? 'bg-[#00c3ff]/10 border-[#00c3ff] shadow-[0_0_20px_rgba(0,195,255,0.2)]'
                                        : 'bg-[#071320]/80 border-[#00c3ff]/20 hover:border-[#00c3ff]/50'}`}
                                >
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#00c3ff]/10 rounded-full blur-[40px] pointer-events-none"></div>
                                    <div className="flex items-center justify-between gap-3 mb-1">
                                        <h4 className={`text-lg font-bold ${selectedMode === 'ai' ? 'text-[#00c3ff]' : 'text-white'}`}>Creative Mode (AI)</h4>
                                        <img src={aiSvg} alt="AI" className="w-8 h-8 rounded-xl border border-[#00c3ff]/40 shrink-0" />
                                    </div>
                                    <p className="text-xs text-[#a0a0a0] mb-2">Dynamic and intelligent exercises generated by AI tailored to your vocabulary.</p>
                                    <span className="inline-block bg-[#00c3ff]/20 text-[#00c3ff] text-[10px] px-2 py-1 rounded font-bold">Limit: {aiLimit}</span>
                                </div>
                            </div>
                        </div>

                        {/* Start Button */}
                        <button
                            disabled={selectedTopicIds.length === 0}
                            onClick={handleStart}
                            className={`relative overflow-visible w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-[#00c3ff]/10 to-[#00c3ff]/10 border border-[#00c3ff]/50 text-[#00c3ff] hover:from-[#00c3ff]/20 hover:to-[#00c3ff]/20 shadow-[0_0_20px_rgba(0,195,255,0.2)] font-bold uppercase tracking-wider rounded-full transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                                selectedMode === 'ai' ? 'pl-16 pr-6' : 'px-6'
                            }`}
                        >
                            {selectedMode === 'ai' ? (
                                <img
                                    src={aiSvg}
                                    alt="AI"
                                    className="absolute left-4 -top-4 w-16 h-16 object-contain drop-shadow-[0_4px_12px_rgba(0,195,255,0.45)] pointer-events-none select-none"
                                />
                            ) : (
                                <MdNotStarted size={22} />
                            )}
                            <span>{selectedMode === 'ai' ? 'Generate' : 'Start'}</span>
                        </button>
                    </div>
                </motion.div>
                )}
            </div>
        </div>
    );
}
