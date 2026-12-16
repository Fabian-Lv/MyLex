import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import aiSvg from '../../assets/icons/AI.svg';
import { FaBolt, FaCheckCircle, FaExclamationTriangle, FaMagic, FaSpinner } from 'react-icons/fa';
import { useVocabulary } from '../../hooks/vocabulary/useVocabulary';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import { renderHighlightedCorrection } from '../../utils/highlightCorrections';

export default function AdaptiveWritingPage() {
  const navigate = useNavigate();
  const { lists, fetchLists } = useVocabulary();

  const [selectedListIds, setSelectedListIds] = useState([]);
  const [level, setLevel] = useState('B1');
  const [loadingPrompt, setLoadingPrompt] = useState(false);
  const [promptData, setPromptData] = useState(null);

  const [userTranslation, setUserTranslation] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [correctionResult, setCorrectionResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  useEffect(() => {
    if (lists.length > 0 && selectedListIds.length === 0) {
      setSelectedListIds([lists[0].id]);
    }
  }, [lists]);

  const toggleListSelection = (id) => {
    setSelectedListIds(prev =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter(x => x !== id) : prev) : [...prev, id]
    );
  };

  const handleGeneratePrompt = async () => {
    if (selectedListIds.length === 0) return;
    setLoadingPrompt(true);
    setErrorMsg(null);
    setCorrectionResult(null);
    setUserTranslation('');

    try {
      const data = await adaptiveAiService.generateTranslationPrompt({
        list_ids: selectedListIds,
        source_language: 'es',
        target_language: 'en',
        level,
        topic: 'everyday conversation and daily life situations',
        word_count: 5,
        trap_count: 2,
        ai_language: 'en'
      });
      setPromptData(data);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Error generating adaptive translation exercise.');
    } finally {
      setLoadingPrompt(false);
    }
  };

  const handleEvaluate = async () => {
    if (!userTranslation.trim() || !promptData) return;
    setEvaluating(true);
    setErrorMsg(null);

    try {
      const targetWords = promptData.target_words.map(w => ({
        word_id: w.word_id,
        name: w.name
      }));
      const targetTraps = promptData.target_traps.map(t => ({
        trap_id: t.trap_id,
        correct_answer: t.correct_answer
      }));

      const res = await adaptiveAiService.correctStructuredTranslation({
        user_translation: userTranslation.trim(),
        original_text: promptData.text_to_translate,
        target_words: targetWords,
        target_traps: targetTraps,
        source_language: 'es',
        target_language: 'en',
        ai_language: 'en'
      });
      setCorrectionResult(res);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Error evaluating translation.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative pb-20">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 pt-6 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80">
        <button
          onClick={() => navigate('/app/dashboard')}
          className="flex items-center text-[#a0a0a0] hover:text-[#00c3ff] font-bold text-xs uppercase tracking-wider transition-colors"
        >
          <GrPrevious className="mr-2" /> Dashboard
        </button>
        <h1 className="text-lg md:text-xl font-black">
          Smart Translation <span className="text-[#00c3ff]">& Writing</span>
        </h1>
        <div className="w-16" />
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 relative z-10 flex flex-col gap-8">

        {/* Step 1: Configuration */}
        <section className="bg-[#0e0c1d]/80 border border-[#00c3ff]/20 rounded-3xl p-6 shadow-xl backdrop-blur-xl">
          <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
            <FaBolt className="text-[#00c3ff]" /> 1. Spaced Repetition Settings (40/30/30)
          </h2>
          <p className="text-xs text-gray-400 mb-4">
            The algorithm blends: 40% unused words, 30% nearly forgotten words, and 30% of your most frequent mistakes.
          </p>

          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex-1">
              <label className="text-xs text-gray-400 font-semibold block mb-1">Linked Lists:</label>
              <div className="flex flex-wrap gap-2">
                {lists.map(list => {
                  const isSelected = selectedListIds.includes(list.id);
                  return (
                    <button
                      key={list.id}
                      onClick={() => toggleListSelection(list.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                        isSelected
                          ? 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff] shadow-md shadow-blue-500/20'
                          : 'bg-[#071320] border-white/10 text-gray-400 hover:border-white/30'
                      }`}
                    >
                      {list.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div>
                <label className="text-xs text-gray-400 font-semibold block mb-1">Level:</label>
                <select
                  value={level}
                  onChange={e => setLevel(e.target.value)}
                  className="bg-[#071320] border border-[#00c3ff]/30 rounded-xl px-3 py-1.5 text-xs text-white"
                >
                  {['A2', 'B1', 'B2', 'C1'].map(l => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>

              <div className="mt-4 md:mt-0">
                <button
                  onClick={handleGeneratePrompt}
                  disabled={loadingPrompt || selectedListIds.length === 0}
                  className="relative overflow-visible pl-14 pr-5 py-2.5 bg-gradient-to-r from-[#00c3ff] to-blue-600 hover:from-[#00c3ff]/80 font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <img
                    src={aiSvg}
                    alt="AI"
                    className="absolute -left-1 -top-3.5 w-14 h-14 object-contain drop-shadow-[0_4px_10px_rgba(0,195,255,0.45)] pointer-events-none select-none"
                  />
                  {loadingPrompt ? <FaSpinner className="animate-spin" /> : <FaMagic />}
                  <span>Generate</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-2xl text-red-400 text-xs flex items-center gap-2">
            <FaExclamationTriangle /> {errorMsg}
          </div>
        )}

        {/* Step 2: The Challenge */}
        {promptData && (
          <section className="bg-[#0e0c1d]/90 border border-[#00c3ff]/30 rounded-3xl p-6 shadow-2xl backdrop-blur-xl flex flex-col gap-6">
            <div>
              <div className="text-xs uppercase font-bold text-[#00c3ff] tracking-wider mb-1">
                Source Text to Translate into English:
              </div>
              <p className="text-base md:text-lg font-medium text-white/95 leading-relaxed bg-[#071320]/60 p-4 rounded-2xl border border-white/5">
                "{promptData.text_to_translate}"
              </p>
              {promptData.context_hint && (
                <span className="text-[11px] text-gray-400 italic mt-2 block">
                  Context hint: {promptData.context_hint}
                </span>
              )}
            </div>

            {/* Target Words & Traps Badges */}
            <div className="flex flex-col gap-2">
              <span className="text-xs text-gray-400 font-semibold">Required target words and traps:</span>
              <div className="flex flex-wrap gap-2">
                {promptData.target_words.map(w => (
                  <span
                    key={w.word_id}
                    className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-300 rounded-lg text-xs font-bold"
                  >
                    {w.name} ({w.priority_bucket})
                  </span>
                ))}
                {promptData.target_traps.map(t => (
                  <span
                    key={t.trap_id}
                    className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-lg text-xs font-bold flex items-center gap-1.5"
                  >
                    <FaExclamationTriangle className="text-[10px]" /> {t.category}: {t.trap_prompt}
                  </span>
                ))}
              </div>
            </div>

            {/* User Input Area */}
            <div>
              <label className="text-xs text-gray-400 font-semibold block mb-1">Your English translation:</label>
              <textarea
                value={userTranslation}
                onChange={e => setUserTranslation(e.target.value)}
                rows={4}
                placeholder="Type your translation here..."
                className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-2xl p-4 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-[#00c3ff] transition-all"
              />
            </div>

            <div className="flex justify-end items-center pt-2">
              <button
                onClick={handleEvaluate}
                disabled={evaluating || !userTranslation.trim()}
                className="relative overflow-visible pl-14 pr-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 font-bold text-sm rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <img
                  src={aiSvg}
                  alt="AI"
                  className="absolute -left-1 -top-3.5 w-14 h-14 object-contain drop-shadow-[0_4px_10px_rgba(0,195,255,0.45)] pointer-events-none select-none"
                />
                {evaluating ? <FaSpinner className="animate-spin" /> : <FaCheckCircle />}
                <span>Evaluate</span>
              </button>
            </div>
          </section>
        )}

        {/* Step 3: Evaluation Results & Live Stats Update */}
        {correctionResult && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#0e0c1d] border border-[#00c3ff]/40 rounded-3xl p-6 shadow-2xl flex flex-col gap-6"
          >
            {/* Score & General Feedback */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h3 className="text-lg font-bold">Smart Assessment</h3>
                <p className="text-xs text-gray-400">{correctionResult.general_feedback}</p>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-2xl font-black text-[#00c3ff]">{correctionResult.score}/100</span>
                <span className="text-[10px] text-gray-400 uppercase font-bold">Score</span>
              </div>
            </div>

            {/* Corrected Text */}
            <div className="bg-[#071320] p-4 rounded-2xl border border-white/5">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                Corrected Native Version:
              </span>
              <p className="text-sm font-medium text-slate-200 leading-relaxed">
                {renderHighlightedCorrection(correctionResult.corrected_text, correctionResult.errors)}
              </p>
            </div>

            {/* Specific Errors */}
            {correctionResult.errors.length > 0 ? (
              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                  Detected Errors (saved to your profile for future practice):
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {correctionResult.errors.map((err, idx) => (
                    <div key={idx} className="bg-red-500/5 border border-red-500/20 p-3 rounded-xl text-xs">
                      <div className="flex justify-between font-bold mb-1">
                        <span className="text-red-300 line-through">"{err.user_input}"</span>
                        <span className="text-emerald-400">→ "{err.suggested_correction}"</span>
                      </div>
                      <p className="text-gray-300 text-[11px]">{err.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-emerald-400 text-xs font-bold flex items-center gap-2">
                <FaCheckCircle /> Excellent! No major errors detected in this translation.
              </div>
            )}

            <div className="pt-2 text-right">
              <button
                onClick={handleGeneratePrompt}
                className="px-5 py-2.5 bg-[#00c3ff]/20 border border-[#00c3ff] text-[#00c3ff] hover:bg-[#00c3ff]/30 text-xs font-bold rounded-xl transition-all"
              >
                Next Exercise →
              </button>
            </div>
          </motion.section>
        )}

      </main>
    </div>
  );
}
