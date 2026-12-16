import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGrammar } from '../../hooks/grammar/useGrammar';
import TransformationExercise from '../../components/grammar/TransformationExercise';
import FillBlankExercise from '../../components/grammar/FillBlankExercise';
import MultipleChoiceExercise from '../../components/grammar/MultipleChoiceExercise';
import MatchingExercise from '../../components/grammar/MatchingExercise';
import SentenceOrderingExercise from '../../components/grammar/SentenceOrderingExercise';
import { progressService } from '../../services/progressService';
import { grammarService } from '../../services/grammarService';
import { GrPrevious } from 'react-icons/gr';
import { FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';

export default function GrammarPractice() {
    const location = useLocation();
    const navigate = useNavigate();
    const [showTheoryModal, setShowTheoryModal] = useState(false);

    const {
        selectedListIds, selectedTopicIds, selectedLanguage, selectedMode,
        setSelectedListIds, setSelectedTopicIds, setSelectedLanguage, setSelectedMode,
        exercises, loadingExercises, currentExerciseIndex, topics,
        startPractice, nextExercise, resetPractice
    } = useGrammar();

    useEffect(() => {
        // console.log("GrammarPractice - location.state:", location.state);
        if (location.state?.selectedTopicIds) {
            // console.log("GrammarPractice - Setting states from location.state");
            setSelectedListIds(location.state.selectedListIds || []);
            setSelectedTopicIds(location.state.selectedTopicIds);
            setSelectedLanguage(location.state.selectedLanguage || 'en');
            setSelectedMode(location.state.selectedMode || 'no_ai');
        }
    }, [location.state]);

    useEffect(() => {
        // console.log("GrammarPractice - Check selectedTopicIds effect:", { selectedTopicIds, selectedListIds });
        if (selectedTopicIds?.length > 0) {
            // console.log("GrammarPractice - Calling startPractice()");
            startPractice();
        }
        return () => resetPractice();
    }, [selectedListIds, selectedTopicIds, selectedLanguage, selectedMode]);

    const handleQuit = () => {
        resetPractice();
        navigate('/app/grammar');
    };

    const handleExerciseComplete = async (isCorrect, userAnswer = '') => {
        const currentEx = exercises[currentExerciseIndex];
        if (currentEx?.word_id) {
            try {
                await progressService.saveBulkProgress([{
                    word_id: currentEx.word_id,
                    game: 'grammar',
                    is_correct: isCorrect
                }]);
            } catch (err) {
                console.error("Failed to save progress", err);
            }
        }

        if (currentEx) {
            const isMatching = currentEx.dynamic === 'matching' && Array.isArray(currentEx.pairs);
            const formattedExpected = isMatching
                ? currentEx.pairs.map((p) => `${p.left} → ${p.right}`).join(' | ')
                : (currentEx.expected_answer || '');
            const formattedContext = isMatching
                ? (currentEx.context_sentence || currentEx.instruction || 'Match pairs')
                : (currentEx.context_sentence || null);

            try {
                await grammarService.recordResult({
                    exercise_id: String(currentEx.id),
                    topic: currentEx.topic || 'grammar',
                    dynamic: currentEx.dynamic || 'fill_in_blank',
                    is_correct: Boolean(isCorrect),
                    user_input: userAnswer || '',
                    expected_answer: formattedExpected,
                    word_name: currentEx.word_name || null,
                    context_sentence: formattedContext,
                    sentence_parts: currentEx.sentence_parts || null,
                    options: currentEx.options || null,
                    instruction: currentEx.instruction || null
                });
            } catch (err) {
                console.error("Failed to record grammar result", err);
            }
        }

        if (currentExerciseIndex < exercises.length - 1) {
            nextExercise();
        } else {
            // Terminado
            alert("Practice completed! Returning to menu.");
            handleQuit();
        }
    };

    if (loadingExercises) {
        return (
            <div className="min-h-screen bg-[#071320] flex items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#00c3ff] border-t-transparent" />
            </div>
        );
    }

    if (!exercises || exercises.length === 0) {
        return (
            <div className="min-h-screen bg-[#071320] flex flex-col items-center justify-center p-4">
                <p className="text-[#a0a0a0] mb-4">Could not generate exercises with this list.</p>
                <button onClick={handleQuit} className="px-6 py-2 bg-[#00c3ff]/10 text-[#00c3ff] rounded-full border border-[#00c3ff]/30">Return to menu</button>
            </div>
        );
    }

    const exercise = exercises[currentExerciseIndex];
    const currentTopicMeta = topics.find(t => t.id === exercise.topic);

    const renderDynamicComponent = () => {
        if (exercise.validation_type === 'skip') {
            return (
                <div className="text-center">
                    <p className="text-xl text-[#a0a0a0] mb-8">{exercise.instruction}</p>
                    <button
                        onClick={() => handleExerciseComplete(true)}
                        className="px-8 py-4 bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 border border-[#00c3ff] text-[#00c3ff] rounded-full font-bold uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(0,195,255,0.3)]"
                    >
                        Continue
                    </button>
                </div>
            );
        }

        switch (exercise.dynamic) {
            case 'transformation':
                return <TransformationExercise exercise={exercise} onComplete={handleExerciseComplete} />;
            case 'fill_in_blank':
            case 'fill_in_auxiliaries':
                return <FillBlankExercise exercise={exercise} onComplete={handleExerciseComplete} />;
            case 'multiple_choice':
                return <MultipleChoiceExercise exercise={exercise} onComplete={handleExerciseComplete} />;
            case 'matching':
                return <MatchingExercise exercise={exercise} onComplete={handleExerciseComplete} />;
            case 'sentence_ordering':
                return <SentenceOrderingExercise exercise={exercise} onComplete={handleExerciseComplete} />;
            default:
                return <p className="text-red-500">Unsupported dynamic: {exercise.dynamic}</p>;
        }
    };

    return (
        <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full"></div>

            <header className="relative z-10 flex items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md bg-[#071320]/80">
                <button
                    onClick={handleQuit}
                    className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-xs"
                >
                    <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
                    Quit
                </button>

                <div className="text-xs font-bold uppercase tracking-widest text-[#00c3ff] px-4 py-1.5 bg-[#00c3ff]/10 rounded-full border border-[#00c3ff]/30 shadow-[0_0_10px_rgba(0,195,255,0.2)]">
                    {currentExerciseIndex + 1} / {exercises.length}
                </div>
            </header>

            <div className="w-full max-w-3xl mx-auto px-4 py-8 md:py-16 relative z-10">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={exercise.id}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.3 }}
                        className="bg-[#0e0c1d]/60 backdrop-blur-xl border border-[#00c3ff]/20 rounded-[30px] p-6 md:p-12 shadow-2xl"
                    >
                        <div className="flex justify-end mb-4">
                            <button
                                onClick={() => setShowTheoryModal(true)}
                                className="text-[#00c3ff] hover:text-white text-xs font-bold uppercase tracking-widest border border-[#00c3ff]/30 hover:bg-[#00c3ff]/20 px-3 py-1.5 rounded-full transition-all"
                            >
                                View Theory
                            </button>
                        </div>
                        {renderDynamicComponent()}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Theory Modal */}
            <AnimatePresence>
                {showTheoryModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 50, opacity: 0 }}
                            className="bg-[#0a0820] border border-[#00c3ff]/30 rounded-3xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
                        >
                            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0e0c1d]">
                                <h3 className="text-xl font-bold text-white">
                                    Theory: <span className="text-[#00c3ff]">{currentTopicMeta?.title || 'Grammar'}</span>
                                </h3>
                                <button
                                    onClick={() => setShowTheoryModal(false)}
                                    className="text-[#a0a0a0] hover:text-white transition-colors"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                            <div className="p-6 overflow-y-auto custom-scrollbar text-[#e0e0e0] leading-relaxed markdown-body">
                                {currentTopicMeta?.theory ? (
                                    <ReactMarkdown>{currentTopicMeta.theory}</ReactMarkdown>
                                ) : (
                                    <p>No theory available for this topic.</p>
                                )}
                            </div>
                            <div className="p-6 border-t border-white/10 flex justify-end bg-[#0e0c1d]">
                                <button
                                    onClick={() => setShowTheoryModal(false)}
                                    className="px-6 py-2 bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] font-bold rounded-full transition-all"
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
