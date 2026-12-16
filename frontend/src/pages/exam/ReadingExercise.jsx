import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useTextHighlighter from '../../hooks/common/useTextHighlighter';
import HighlightToolbar from '../../components/common/HighlightToolbar';
import { GrPrevious } from 'react-icons/gr';
import {
  FaBookOpen,
  FaDatabase,
  FaCheckCircle,
  FaTimes,
  FaRedo,
  FaLightbulb,
  FaPuzzlePiece,
  FaLayerGroup,
  FaPlay,
  FaExclamationTriangle
} from 'react-icons/fa';
import { GiParrotHead } from 'react-icons/gi';
import { examService } from '../../services/examService';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import aiSvg from '../../assets/icons/AI.svg';

export default function ReadingExercise() {
  const { part } = useParams();
  const navigate = useNavigate();
  const partNumber = parseInt(part || '1');

  const [penMode, setPenMode] = useState(false);

  // Refs para cada zona que se puede subrayar:
  const passageRef = useRef(null);      // texto de lectura
  const questionsRef = useRef(null);    // bloque de preguntas
  const sectionRef = useRef(null);      // Part 7: sección activa
  const sentencesRef = useRef(null);    // Part 6: pool de oraciones
  const highlightRefs = useMemo(
    () => [passageRef, questionsRef, sectionRef, sentencesRef],
    []
  );

  useTextHighlighter(highlightRefs, { penMode });

  const [mode, setMode] = useState('bank'); // 'bank' | 'ai' | 'errors'
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exercise, setExercise] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [errorLogs, setErrorLogs] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  // For Part 7 section tab switcher (A, B, C, D)
  const [activeSectionTab, setActiveSectionTab] = useState('A');

  useEffect(() => {
    setStarted(false);
    setExercise(null);
    setResult(null);
    setUserAnswers({});
    if (mode === 'errors') {
      loadSectionErrors();
    }
  }, [partNumber, mode]);

  const loadSectionErrors = async () => {
    try {
      setLoadingErrors(true);
      const logs = await adaptiveAiService.getErrorLogs(`reading_part${partNumber}`, 50);
      setErrorLogs(logs || []);
    } catch (err) {
      console.error('Failed to load section errors:', err);
    } finally {
      setLoadingErrors(false);
    }
  };

  const loadExercise = async (selectedMode) => {
    try {
      setLoading(true);
      setResult(null);
      setUserAnswers({});
      setActiveSectionTab('A');
      setStarted(true);
      const data = await examService.getReadingExercise(partNumber, selectedMode);
      setExercise(data);
    } catch (err) {
      console.error('Failed to load reading exercise:', err);
      setExercise(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (itemId, val) => {
    setUserAnswers((prev) => ({ ...prev, [itemId]: val }));
  };

  const handleSubmit = async () => {
    if (Object.keys(userAnswers).length === 0) return;
    try {
      setSubmitting(true);
      const res = await examService.submitReadingExercise(partNumber, {
        part: partNumber,
        mode,
        exercise_id: exercise?.id,
        answers: userAnswers
      });
      setResult(res);
    } catch (err) {
      console.error('Failed to submit reading answers:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const isMultipleChoiceCloze = partNumber === 1;
  const isOpenClozeOrWordFormation = partNumber === 2 || partNumber === 3;
  const isKeyWordTransformation = partNumber === 4;
  const isReadingComprehension = partNumber === 5;
  const isGappedText = partNumber === 6;
  const isMultipleMatching = partNumber === 7;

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
            Reading & Use of English · <span className="text-[#00c3ff]">Part {partNumber}</span>
          </h1>
        </div>

        {/* Mode Selector (Bank vs AI vs Errors) */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-700">
          <button
            onClick={() => setMode('bank')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${mode === 'bank'
              ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <FaDatabase /> Bank
          </button>
          <button
            onClick={() => setMode('ai')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${mode === 'ai'
              ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-white'
              }`}
          >
            <GiParrotHead className="text-sm" /> AI Custom
          </button>
          <button
            onClick={() => setMode('errors')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${mode === 'errors'
              ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-[#00c3ff]'
              }`}
          >
            <FaRedo /> Errors Review
          </button>
        </div>
      </header>

      {started && exercise && (
        <HighlightToolbar
          penMode={penMode}
          setPenMode={setPenMode}
          containerRefs={highlightRefs}
          fixed
        />
      )}
      {/* Main Content */}
      <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-8">
        {!started ? (
          mode === 'errors' ? (
            <ErrorReviewPanel
              title={`Reading Part ${partNumber} · Recorded Errors`}
              subtitle="Review mistakes logged in this section or retry an exercise where errors occurred."
              errors={errorLogs}
              loading={loadingErrors}
              emptyTitle={`No recorded errors found for Part ${partNumber}`}
              emptyMessage="Complete exercises in Bank or AI mode to track mistakes here."
              ctaLabel="Retry Failed Exercise"
              onPracticeErrors={() => loadExercise('errors')}
              getPrompt={(log) => log.exercise_data?.title || `Reading Part ${partNumber}`}
              getCategory={(log) => log.error_category}
              getItemLabel={(log) => {
                if (log.exercise_data?.failed_gap) return `Gap ${log.exercise_data.failed_gap}`;
                if (log.exercise_data?.failed_item) return `Item ${log.exercise_data.failed_item}`;
                if (log.exercise_data?.failed_question) return `Question ${log.exercise_data.failed_question}`;
                return null;
              }}
            />
          ) : (
            <div className="p-8 md:p-12 rounded-3xl bg-slate-900/80 border border-[#00c3ff]/30 text-center space-y-5 shadow-xl">
              <span className="inline-block px-3 py-1 rounded-full bg-[#00c3ff]/15 text-[#00c3ff] text-[11px] font-black uppercase tracking-wider border border-[#00c3ff]/30">
                {mode === 'ai' ? 'AI Custom Generation' : 'Adaptive Bank Selection'}
              </span>
              <h2 className="text-2xl font-black text-white">
                Reading & Use of English · Part {partNumber}
              </h2>
              <p className="text-xs md:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                {mode === 'ai'
                  ? 'Creating with AI generates a personalized Cambridge B2 exercise built around your vocabulary and past mistakes.'
                  : 'Bank mode selects an exercise from our curated question bank, prioritizing sections where you had previous errors.'}
              </p>

              {/* Bank vs AI Switch */}
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-700">
                  <button
                    type="button"
                    onClick={() => setMode('bank')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${mode === 'bank'
                      ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                      : 'text-slate-400 hover:text-white'
                      }`}
                  >
                    <FaDatabase /> Bank
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('ai')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${mode === 'ai'
                      ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                      : 'text-slate-400 hover:text-white'
                      }`}
                  >
                    <GiParrotHead className="text-sm" /> AI Custom
                  </button>
                </div>
              </div>
              <div className="flex justify-center items-center pt-2">
                <button
                  onClick={() => loadExercise(mode)}
                  className={`relative overflow-visible py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all inline-flex items-center gap-2 cursor-pointer ${mode === 'ai' ? 'pl-14 pr-7' : 'px-7'
                    }`}
                >
                  {mode === 'ai' && (
                    <img
                      src={aiSvg}
                      alt="AI"
                      className="absolute -left-1 -top-3.5 w-14 h-14 object-contain drop-shadow-[0_4px_10px_rgba(0,195,255,0.45)] pointer-events-none select-none"
                    />
                  )}
                  <FaPlay />
                  <span>{mode === 'ai' ? 'Generate' : `Start Part ${partNumber}`}</span>
                </button>
              </div>
            </div>
          )
        ) : loading ? (
          <div className="py-24 text-center text-gray-400 space-y-3">
            <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">
              Loading Part {partNumber} exercise ({mode === 'ai' ? 'Generating with AI...' : mode === 'errors' ? 'Searching previous errors in this section...' : 'Fetching from bank'})...
            </p>
          </div>
        ) : !exercise ? (
          <div className="p-12 text-center text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
            {mode === 'errors' ? 'No registered errors found for this part yet. Good job!' : 'No exercise available. Try switching mode.'}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Title & Instructions Banner */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-extrabold tracking-widest text-[#00c3ff] flex items-center gap-1.5">
                  {mode === 'ai' ? (
                    <>
                      <GiParrotHead className="text-sm" /> AI Personalized
                    </>
                  ) : (
                    <>
                      <FaDatabase /> Question Bank
                    </>
                  )}
                </span>
                <button
                  onClick={() => loadExercise(mode)}
                  className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <FaRedo /> New Exercise
                </button>
              </div>
              <h2 className="text-2xl font-extrabold text-white">{exercise.title}</h2>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                {partNumber === 1 && 'Read the text and choose the best word (A, B, C or D) for each gap.'}
                {partNumber === 2 && 'Read the text and write exactly ONE word in each gap.'}
                {partNumber === 3 && 'Use the root word in capitals to form a word that fits the gap.'}
                {partNumber === 4 && 'Complete the second sentence using between 2 and 5 words, including the keyword in CAPITALS.'}
                {partNumber === 5 && 'Read the article and choose the best answer (A, B or C) for each question.'}
                {partNumber === 6 && 'Six sentences have been removed from the article. Choose from sentences (A–G) the one which fits each gap (1–6). There is one extra sentence.'}
                {partNumber === 7 && 'Read the four text sections (A–D). For questions 1–10, match each statement with the correct section.'}
              </p>
            </motion.div>

            {/* Reading Passage (Parts 1, 2, 3, 5, 6) */}
            {exercise.text && (
              <motion.div
                ref={passageRef}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 md:p-8 rounded-2xl bg-[#0f172a]/80 border border-slate-700/60 shadow-xl text-base md:text-lg text-slate-200 leading-relaxed space-y-4 whitespace-pre-line"
              >
                {exercise.text}
              </motion.div>
            )}

            {/* PART 1, 2, 3: GAPS */}
            {isOpenClozeOrWordFormation || isMultipleChoiceCloze ? (
              exercise.gaps && exercise.gaps.length > 0 && (
                <div ref={questionsRef} className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff]">
                    Your Answers for Gaps 1 to {exercise.gaps.length}:
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {exercise.gaps.map((g) => {
                      const numStr = String(g.number);
                      const resItem = result?.results.find((r) => r.item_id === numStr);

                      return (
                        <div
                          key={g.number}
                          className={`p-4 rounded-xl border transition-all ${resItem
                            ? resItem.is_correct
                              ? 'bg-emerald-950/20 border-emerald-500/40'
                              : 'bg-rose-950/20 border-rose-500/40'
                            : 'bg-slate-900/70 border-slate-800'
                            }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-sm text-white">Gap ({g.number})</span>
                            {g.root && (
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-[#00c3ff] font-extrabold text-xs tracking-wider border border-slate-700">
                                {g.root}
                              </span>
                            )}
                            {resItem && (
                              <span className="text-xs font-bold">
                                {resItem.is_correct ? (
                                  <span className="text-emerald-400 flex items-center gap-1">
                                    <FaCheckCircle /> Correct
                                  </span>
                                ) : (
                                  <span className="text-rose-400 flex items-center gap-1">
                                    <FaTimes /> Answer: {resItem.correct_answer}
                                  </span>
                                )}
                              </span>
                            )}
                          </div>

                          {g.options ? (
                            <div className="grid grid-cols-2 gap-2 mt-2">
                              {g.options.map((opt, oIdx) => {
                                const letter = opt.charAt(0);
                                const isSelected = userAnswers[numStr] === letter;
                                return (
                                  <button
                                    key={oIdx}
                                    disabled={!!result}
                                    onClick={() => handleAnswerChange(numStr, letter)}
                                    className={`p-2 rounded-lg text-xs font-medium border text-left transition-all ${isSelected
                                      ? 'border-[#00c3ff] bg-[#00c3ff]/20 text-white font-bold'
                                      : 'border-slate-800 bg-slate-800/50 text-slate-300 hover:border-slate-600'
                                      }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <input
                              type="text"
                              disabled={!!result}
                              placeholder="Type 1 word..."
                              value={userAnswers[numStr] || ''}
                              onChange={(e) => handleAnswerChange(numStr, e.target.value)}
                              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00c3ff]"
                            />
                          )}

                          {resItem?.explanation && (
                            <p className="text-xs text-slate-400 mt-2 italic">
                              {resItem.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )
            ) : null}

            {/* PART 4: KEY WORD TRANSFORMATIONS */}
            {isKeyWordTransformation && exercise.pairs && (
              <div className="space-y-6">
                {exercise.pairs.map((p, idx) => {
                  const pId = String(p.index || idx + 1);
                  const resItem = result?.results.find((r) => r.item_id === pId);

                  return (
                    <div
                      key={pId}
                      className={`p-5 rounded-2xl border space-y-3 ${resItem
                        ? resItem.is_correct
                          ? 'bg-emerald-950/20 border-emerald-500/40'
                          : 'bg-rose-950/20 border-rose-500/40'
                        : 'bg-slate-900/80 border-slate-800'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                          Transformation {pId}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-[#00c3ff]/10 text-[#00c3ff] font-black text-xs tracking-widest border border-[#00c3ff]/30">
                          {p.keyword}
                        </span>
                      </div>

                      <div className="text-sm md:text-base text-slate-300 font-medium">
                        "{p.original}"
                      </div>

                      <div className="text-sm md:text-base text-white font-semibold pt-1">
                        {p.prompt}
                      </div>

                      <input
                        type="text"
                        disabled={!!result}
                        placeholder="Complete with 2 to 5 words..."
                        value={userAnswers[pId] || ''}
                        onChange={(e) => handleAnswerChange(pId, e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:border-[#00c3ff]"
                      />

                      {resItem && (
                        <div className="pt-2 border-t border-slate-800 text-xs">
                          {resItem.is_correct ? (
                            <span className="text-emerald-400 font-bold flex items-center gap-1">
                              <FaCheckCircle /> Correct transformation!
                            </span>
                          ) : (
                            <div className="space-y-1">
                              <span className="text-rose-400 font-bold flex items-center gap-1">
                                <FaTimes /> Expected: <span className="underline text-white font-extrabold ml-1">{resItem.correct_answer}</span>
                              </span>
                              {resItem.explanation && (
                                <p className="text-slate-400 italic">{resItem.explanation}</p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* PART 5: MULTIPLE CHOICE COMPREHENSION (6 QUESTIONS) */}
            {isReadingComprehension && exercise.questions && (
              <div className="space-y-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff]">
                  Questions 1 to {exercise.questions.length}:
                </h3>

                <div ref={questionsRef} className="space-y-6">
                  {exercise.questions.map((q) => {
                    const qId = String(q.number);
                    const resItem = result?.results.find((r) => r.item_id === qId);

                    return (
                      <div
                        key={q.number}
                        className={`p-6 rounded-2xl border space-y-3 transition-all ${resItem
                          ? resItem.is_correct
                            ? 'bg-emerald-950/20 border-emerald-500/40'
                            : 'bg-rose-950/20 border-rose-500/40'
                          : 'bg-slate-900/80 border-slate-800'
                          }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-xs uppercase tracking-wider text-slate-400">
                            Question {q.number}
                          </span>
                          {resItem && (
                            <span className="text-xs font-bold">
                              {resItem.is_correct ? (
                                <span className="text-emerald-400 flex items-center gap-1">
                                  <FaCheckCircle /> Correct
                                </span>
                              ) : (
                                <span className="text-rose-400 flex items-center gap-1">
                                  <FaTimes /> Answer: {resItem.correct_answer}
                                </span>
                              )}
                            </span>
                          )}
                        </div>

                        <div className="text-base text-white font-semibold">{q.question}</div>

                        <div className="grid grid-cols-1 gap-2 pt-2">
                          {q.options?.map((opt, oIdx) => {
                            const letter = opt.charAt(0);
                            const isSelected = userAnswers[qId] === letter;
                            let btnStyle = 'border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-600';

                            if (isSelected) {
                              btnStyle = 'border-[#00c3ff] bg-[#00c3ff]/20 text-white font-bold shadow-md';
                            }

                            if (resItem) {
                              if (resItem.correct_answer === letter) {
                                btnStyle = 'border-emerald-500 bg-emerald-950/40 text-emerald-200 font-bold';
                              } else if (isSelected && !resItem.is_correct) {
                                btnStyle = 'border-rose-500 bg-rose-950/40 text-rose-200';
                              }
                            }

                            return (
                              <button
                                key={oIdx}
                                disabled={!!result}
                                onClick={() => handleAnswerChange(qId, letter)}
                                className={`p-3 rounded-xl border text-left text-sm transition-all flex items-center justify-between ${btnStyle}`}
                              >
                                <span>{opt}</span>
                                {isSelected && <span className="w-2 h-2 rounded-full bg-[#00c3ff]" />}
                              </button>
                            );
                          })}
                        </div>

                        {resItem?.explanation && (
                          <p className="text-xs text-slate-400 mt-2 italic border-t border-slate-800 pt-2">
                            {resItem.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PART 6: GAPPED TEXT (6 GAPS & 7 EXTRACTED SENTENCES) */}
            {isGappedText && exercise.sentences && (
              <div className="space-y-6">
                {/* 7 Sentences Reference Pool */}
                <div ref={sentencesRef} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#00c3ff] flex items-center gap-2">
                    <FaPuzzlePiece />
                    <span>Sentences A to G (One sentence is extra and not used):</span>
                  </h3>
                  <div className="grid grid-cols-1 gap-2 text-xs text-slate-300">
                    {exercise.sentences.map((s) => (
                      <div
                        key={s.letter}
                        className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-2.5"
                      >
                        <span className="font-extrabold text-[#00c3ff] px-2 py-0.5 rounded bg-slate-900 border border-slate-700">
                          {s.letter}
                        </span>
                        <span className="leading-relaxed">{s.sentence}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6 Gap Placeholders Selectors */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                    Assign a Sentence to Each Gap:
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((gapNum) => {
                      const gStr = String(gapNum);
                      const resItem = result?.results.find((r) => r.item_id === `Gap ${gStr}`);

                      return (
                        <div
                          key={gapNum}
                          className={`p-4 rounded-xl border space-y-2 transition-all ${resItem
                            ? resItem.is_correct
                              ? 'bg-emerald-950/20 border-emerald-500/40'
                              : 'bg-rose-950/20 border-rose-500/40'
                            : 'bg-slate-900/80 border-slate-800'
                            }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs uppercase tracking-wider text-white">
                              Gap [{gapNum}]
                            </span>
                            {resItem && (
                              <span className="text-xs font-bold">
                                {resItem.is_correct ? (
                                  <span className="text-emerald-400 flex items-center gap-1">
                                    <FaCheckCircle className="text-xs" /> Correct
                                  </span>
                                ) : (
                                  <span className="text-rose-400 flex items-center gap-1">
                                    <FaTimes className="text-xs" /> {resItem.correct_answer}
                                  </span>
                                )}
                              </span>
                            )}
                          </div>

                          <select
                            disabled={!!result}
                            value={userAnswers[gStr] || ''}
                            onChange={(e) => handleAnswerChange(gStr, e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-[#00c3ff]"
                          >
                            <option value="">Select Sentence...</option>
                            {exercise.sentences.map((st) => (
                              <option key={st.letter} value={st.letter}>
                                Sentence {st.letter}: {st.sentence.slice(0, 35)}...
                              </option>
                            ))}
                          </select>

                          {resItem?.explanation && (
                            <p className="text-[11px] text-slate-400 italic pt-1">
                              {resItem.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* PART 7: MULTIPLE MATCHING (4 SECTIONS & 10 STATEMENTS) */}
            {isMultipleMatching && exercise.text_sections && exercise.statements && (
              <div className="space-y-6">
                {/* Section Switcher Tabs */}
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#00c3ff] flex items-center gap-1.5">
                      <FaLayerGroup />
                      <span>Four Text Sections:</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {['A', 'B', 'C', 'D'].map((secKey) => (
                        <button
                          key={secKey}
                          onClick={() => setActiveSectionTab(secKey)}
                          className={`w-9 h-9 rounded-xl text-xs font-black transition-all border ${activeSectionTab === secKey
                            ? 'bg-[#00c3ff] text-slate-950 border-[#00c3ff] shadow-md'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                            }`}
                        >
                          {secKey}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Active Section Text Display */}
                  <div ref={sectionRef} className="p-5 rounded-xl bg-slate-950 border border-slate-800 text-sm md:text-base text-slate-200 leading-relaxed whitespace-pre-line">
                    <span className="font-black text-[#00c3ff] block mb-2 text-xs uppercase tracking-widest">
                      Section {activeSectionTab}
                    </span>
                    {exercise.text_sections[activeSectionTab]}
                  </div>
                </div>

                {/* 10 Statements List */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                    Statements 1 to 10 (Which section mentions the following?):
                  </h3>

                  <div className="space-y-3">
                    {exercise.statements.map((st) => {
                      const sId = String(st.number);
                      const resItem = result?.results.find((r) => r.item_id === `Statement ${sId}`);

                      return (
                        <div
                          key={st.number}
                          className={`p-4 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-3 transition-all ${resItem
                            ? resItem.is_correct
                              ? 'bg-emerald-950/20 border-emerald-500/40'
                              : 'bg-rose-950/20 border-rose-500/40'
                            : 'bg-slate-900/80 border-slate-800'
                            }`}
                        >
                          <div className="flex items-start gap-3 flex-1">
                            <span className="font-extrabold text-xs text-[#00c3ff] px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                              {st.number}
                            </span>
                            <span className="text-sm text-slate-200 leading-snug">
                              {st.statement}
                            </span>
                          </div>

                          {/* 4 Section Buttons A, B, C, D */}
                          <div className="flex items-center gap-2 self-end md:self-auto">
                            {['A', 'B', 'C', 'D'].map((secLetter) => {
                              const isSelected = userAnswers[sId] === secLetter;
                              return (
                                <button
                                  key={secLetter}
                                  disabled={!!result}
                                  onClick={() => handleAnswerChange(sId, secLetter)}
                                  className={`w-8 h-8 rounded-lg text-xs font-black transition-all border ${isSelected
                                    ? 'bg-[#00c3ff] text-slate-950 border-[#00c3ff] shadow-md'
                                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                                    }`}
                                >
                                  {secLetter}
                                </button>
                              );
                            })}

                            {resItem && (
                              <span className="text-xs font-bold ml-2">
                                {resItem.is_correct ? (
                                  <span className="text-emerald-400 inline-flex items-center">
                                    <FaCheckCircle className="text-xs" />
                                  </span>
                                ) : (
                                  <span className="text-rose-400 font-bold inline-flex items-center gap-1">
                                    <FaTimes className="text-xs" /> {resItem.correct_answer}
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Submission & Score Summary */}
            <div className="pt-4 flex flex-col md:flex-row items-center justify-between gap-4">
              {result && (
                <div className="p-4 rounded-xl bg-slate-900 border border-[#00c3ff]/40 text-sm font-bold text-slate-200">
                  Total Score:{' '}
                  <span className="text-lg font-extrabold text-[#00c3ff]">
                    {result.score} / {result.total}
                  </span>{' '}
                  ({result.percentage}%) · Mistakes saved to your review bank.
                </div>
              )}

              <div className="flex items-center gap-3 ml-auto">
                {result ? (
                  <button
                    onClick={() => loadExercise(mode)}
                    className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-all text-xs"
                  >
                    Next Exercise
                  </button>
                ) : (
                  <button
                    disabled={submitting || Object.keys(userAnswers).length === 0}
                    onClick={handleSubmit}
                    className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-extrabold hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 text-xs"
                  >
                    {submitting ? 'Scoring...' : 'Submit Answers'}
                    <FaCheckCircle />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
