import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import { FaPenFancy, FaCheckCircle, FaExclamationTriangle, FaRedo, FaStar } from 'react-icons/fa';
import { examService } from '../../services/examService';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import aiSvg from '../../assets/icons/AI.svg';
import { renderHighlightedCorrection } from '../../utils/highlightCorrections';

export default function WritingFCE() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialPart = parseInt(searchParams.get('part') || '1');

  const [part, setPart] = useState(initialPart);
  const [formatType, setFormatType] = useState('essay');
  const [loadingPrompt, setLoadingPrompt] = useState(true);
  const [promptData, setPromptData] = useState(null);
  const [text, setText] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [viewMode, setViewMode] = useState('write'); // 'write' | 'errors'
  const [errorLogs, setErrorLogs] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  const loadWritingErrors = async () => {
    try {
      setLoadingErrors(true);
      const logs = await adaptiveAiService.getErrorLogs('writing_fce', 50);
      setErrorLogs(logs || []);
    } catch (err) {
      console.error('Failed to load writing errors:', err);
    } finally {
      setLoadingErrors(false);
    }
  };

  useEffect(() => {
    loadPrompt(part, formatType);
  }, [part, formatType]);

  const loadPrompt = async (p, f) => {
    try {
      setLoadingPrompt(true);
      setEvaluation(null);
      setText('');
      const data = await examService.getWritingPrompt(p, f);
      setPromptData(data);
    } catch (err) {
      console.error('Failed to load writing prompt:', err);
    } finally {
      setLoadingPrompt(false);
    }
  };

  const words = text.trim() ? text.trim().split(/\s+/) : [];
  const wordCount = words.length;
  const isWordCountValid = wordCount >= 140 && wordCount <= 190;

  const handleEvaluate = async () => {
    if (!text.trim() || !promptData) return;
    try {
      setEvaluating(true);
      const res = await examService.evaluateWriting({
        exercise_id: promptData.exercise_id || null,
        part,
        format_type: formatType,
        prompt: promptData.topic_prompt,
        text,
        target_words: promptData.user_random_words || []
      });
      setEvaluation(res);
    } catch (err) {
      console.error('Failed to evaluate writing:', err);
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
        <div className="flex w-full md:w-auto justify-between items-center">
          <button
            onClick={() => navigate('/app/exam')}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Exam Menu
          </button>
        </div>

        <div className="flex items-center gap-3">
          <h1 className="text-lg md:text-xl font-extrabold text-white flex items-center gap-2">
            Writing Paper · <span className="text-[#00c3ff]">Part {part}</span>
          </h1>
        </div>

        {/* Part, Format & View Mode Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-700">
            <button
              onClick={() => setViewMode('write')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'write' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Write
            </button>
            <button
              onClick={() => {
                setViewMode('errors');
                loadWritingErrors();
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === 'errors' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-[#00c3ff]'
              }`}
            >
              <FaExclamationTriangle className="text-[10px]" /> My Errors
            </button>
          </div>

          <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-700">
            <button
              onClick={() => {
                setPart(1);
                setFormatType('essay');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                part === 1 ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Part 1 (Essay)
            </button>
            <button
              onClick={() => {
                setPart(2);
                setFormatType('article');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                part === 2 ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Part 2 (Choice)
            </button>
          </div>

          {part === 2 && (
            <select
              value={formatType}
              onChange={(e) => setFormatType(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-[#00c3ff]"
            >
              <option value="article">Article</option>
              <option value="email">Email / Letter</option>
              <option value="review">Review</option>
              <option value="report">Report</option>
            </select>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-6">
        {viewMode === 'errors' ? (
          <ErrorReviewPanel
            title="Writing FCE · Recorded Errors"
            subtitle="All grammar, spelling, and missed recommended vocabulary items logged from your Writing FCE evaluations."
            errors={errorLogs}
            loading={loadingErrors}
            emptyTitle="No recorded Writing FCE errors yet"
            emptyMessage="Submit an essay or Part 2 writing for AI assessment to see specific mistakes and missed vocabulary tracked here."
            getPrompt={(log) => log.word_name || `Mistake #${log.id}`}
            getCategory={(log) => log.error_category}
          />
        ) : loadingPrompt ? (
          <div className="py-24 text-center text-gray-400 space-y-3">
            <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Preparing official Cambridge prompt and vocabulary...</p>
          </div>
        ) : !promptData ? (
          <div className="p-12 text-center text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
            No writing prompt found.
          </div>
        ) : (
          <div className="space-y-6">
            {/* Prompt Box */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="px-3 py-1 rounded-full bg-[#00c3ff]/10 text-[#00c3ff] text-xs font-extrabold uppercase tracking-wider border border-[#00c3ff]/30">
                  {promptData.format_type.toUpperCase()}
                </span>
                <span className="text-xs text-slate-400 font-semibold">140 – 190 words</span>
              </div>

              <h2 className="text-xl md:text-2xl font-extrabold text-white">{promptData.title}</h2>
              <div className="text-sm md:text-base text-slate-300 leading-relaxed whitespace-pre-line bg-slate-800/40 p-4 rounded-xl border border-slate-700/60">
                {promptData.topic_prompt}
              </div>

              {/* Required Vocabulary Badges */}
              {promptData.user_random_words?.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <span>
                      Incorporate these {promptData.user_random_words.length} words &amp; error targets from your vocabulary:
                    </span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {promptData.user_random_words.map((w, wIdx) => {
                      const isUsed = text.toLowerCase().includes(w.toLowerCase());
                      return (
                        <span
                          key={wIdx}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                            isUsed
                              ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                              : 'bg-slate-800 border-slate-700 text-slate-300'
                          }`}
                        >
                          {isUsed && <FaCheckCircle className="text-emerald-400" />}
                          <span>{w}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Editor Area */}
            <div className="p-6 rounded-2xl bg-[#0f172a]/80 border border-slate-700/60 shadow-xl space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 uppercase tracking-wider">
                  Your Response
                </span>
                <span
                  className={`px-3 py-1 rounded-full font-bold border ${
                    isWordCountValid
                      ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40'
                      : wordCount > 190
                      ? 'bg-rose-950/40 text-rose-300 border-rose-500/40'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {wordCount} / 190 words {isWordCountValid && ' - Target reached'}
                </span>
              </div>

              <textarea
                rows={12}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Draft your essay/article here (aim between 140 and 190 words)..."
                className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-[#00c3ff] leading-relaxed resize-y text-sm md:text-base"
              />

              <div className="flex items-center justify-end pt-3">
                <button
                  disabled={evaluating || wordCount < 50}
                  onClick={handleEvaluate}
                  className="relative overflow-visible pl-16 pr-7 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  <img
                    src={aiSvg}
                    alt="AI Examiner"
                    className="absolute -left-1 -top-4 w-16 h-16 object-contain drop-shadow-[0_4px_12px_rgba(0,195,255,0.45)] pointer-events-none select-none"
                  />
                  {evaluating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Grading...</span>
                    </>
                  ) : (
                    <>
                      <span>Evaluate</span>
                      <FaCheckCircle />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Feedback / Results Section */}
            {evaluation && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 md:p-8 rounded-3xl bg-slate-900/90 border border-[#00c3ff]/40 shadow-2xl space-y-6"
              >
                {/* Score Banner */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6">
                  <div>
                    <h3 className="text-2xl font-extrabold text-white">Examiner Assessment</h3>
                    <p className="text-xs text-slate-400 mt-1">{evaluation.feedback_summary}</p>
                  </div>
                  <div className="text-center sm:text-right">
                    <div className="text-xs uppercase font-extrabold tracking-wider text-slate-400">Total Score</div>
                    <div className="text-3xl font-black text-[#00c3ff]">{evaluation.total_score} / 20</div>
                  </div>
                </div>

                {/* 4 Cambridge Criteria Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {Object.entries(evaluation.scores || {}).map(([crit, val]) => (
                    <div key={crit} className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 text-center">
                      <div className="text-xs text-slate-400 font-bold capitalize">
                        {crit.replace(/([A-Z])/g, ' $1')}
                      </div>
                      <div className="text-xl font-extrabold text-white mt-1">{val} / 5</div>
                    </div>
                  ))}
                </div>

                {/* Minimal Corrected Text */}
                {evaluation.corrected_text && (
                  <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                      Corrected Text (Only Strictly Incorrect Parts Fixed)
                    </h4>
                    <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                      {renderHighlightedCorrection(evaluation.corrected_text, evaluation.corrections)}
                    </p>
                  </div>
                )}

                {/* Recommended Vocabulary Usage (No Score Penalty) */}
                {(evaluation.target_words_used?.length > 0 || evaluation.missed_target_words?.length > 0) && (
                  <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#00c3ff]">
                        Recommended Vocabulary (Using them boosts mastery · No Score Penalty)
                      </h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {evaluation.target_words_used?.map((w, idx) => (
                        <span key={`used-${idx}`} className="px-2.5 py-1 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                          ✓ {w}
                        </span>
                      ))}
                      {evaluation.missed_target_words?.map((w, idx) => (
                        <span key={`missed-${idx}`} className="px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs font-bold">
                          ✗ {w} (not used)
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Corrections List */}
                {evaluation.corrections?.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-rose-400">
                      Identified Errors & Better Alternatives:
                    </h4>
                    <div className="space-y-2">
                      {evaluation.corrections.map((c, cIdx) => (
                        <div key={cIdx} className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/30 text-xs space-y-1">
                          <div className="text-rose-300">
                            <span className="font-bold text-rose-400">Original:</span> "{c.original}"
                          </div>
                          <div className="text-emerald-300">
                            <span className="font-bold text-emerald-400">Correction:</span> "{c.correction}"
                          </div>
                          {c.explanation && (
                            <p className="text-slate-400 italic pt-1 border-t border-slate-800/60">
                              {c.explanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Next Step Prompt */}
                <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs md:text-sm text-slate-300">
                    {part === 1
                      ? 'Great job completing Part 1! Continue to Part 2 or try another Part 1 essay.'
                      : 'Great job completing Part 2! Practice another Writing prompt or return to Part 1.'}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {part === 1 ? (
                      <>
                        <button
                          onClick={() => {
                            setPart(2);
                            setFormatType('article');
                            setText('');
                            setEvaluation(null);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
                        >
                          Continue to Part 2 →
                        </button>
                        <button
                          onClick={() => loadPrompt(1, 'essay')}
                          className="px-5 py-2.5 rounded-xl bg-slate-800 border border-[#00c3ff]/40 text-[#00c3ff] hover:bg-[#00c3ff]/10 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                        >
                          Do Another Writing
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => loadPrompt(2, formatType)}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer"
                        >
                          Do Another Writing
                        </button>
                        <button
                          onClick={() => {
                            setPart(1);
                            setFormatType('essay');
                            setText('');
                            setEvaluation(null);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-slate-800 border border-[#00c3ff]/40 text-[#00c3ff] hover:bg-[#00c3ff]/10 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                        >
                          Go to Part 1 (Essay)
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
