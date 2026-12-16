import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import {
  FaCompass,
  FaBookOpen,
  FaCheckCircle,
  FaPenNib,
  FaListUl,
  FaChartLine,
  FaClock,
  FaCalendarAlt,
  FaVolumeUp,
  FaArrowRight,
  FaArrowLeft,
  FaExpand,
  FaCompress,
  FaLayerGroup,
  FaLightbulb,
  FaSearch,
  FaHeadphones
} from 'react-icons/fa';

export default function StudyMapPage() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const slides = [
    {
      id: 'overview',
      category: 'Overview',
      title: 'MyLex Comprehensive Learning Map',
      subtitle: 'Your complete learning architecture to achieve fluency and pass the Cambridge B2 First exam.',
      render: () => (
        <div className="space-y-6">
          <p className="text-sm md:text-base text-slate-300 leading-relaxed">
            MyLex combines four complementary pillars to ensure every structure you study conceptually is transferred into long-term memory and real spoken and written production.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#00c3ff]/10 text-[#00c3ff] flex items-center justify-center text-lg">
                <FaBookOpen />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#00c3ff]">Pillar 01</span>
              <h4 className="text-base font-bold text-white">Theory & Grammar</h4>
              <p className="text-xs text-slate-400">11 pillars from A1 to C2 explained step-by-step with rules, slides, and clear examples.</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg">
                <FaCheckCircle />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">Pillar 02</span>
              <h4 className="text-base font-bold text-white">Guided Practice</h4>
              <p className="text-xs text-slate-400">Interactive exercises with common trap detection and listening comprehension.</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-300 flex items-center justify-center text-lg">
                <FaPenNib />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">Pillar 03</span>
              <h4 className="text-base font-bold text-white">Cambridge Exam</h4>
              <p className="text-xs text-slate-400">Official B2 First mock tests: Reading (Parts 1-7), Writing, and Speaking with AI phonetics.</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-slate-700/30 text-slate-300 flex items-center justify-center text-lg">
                <FaListUl />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-300">Pillar 04</span>
              <h4 className="text-base font-bold text-white">Lexical Retention</h4>
              <p className="text-xs text-slate-400">Custom word lists, real-image association, and spaced-repetition vocabulary games.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'theory',
      category: 'Pillar 01 · Foundations',
      title: 'Grammar Roadmap: Master Theory from A1 to C2',
      subtitle: 'The conceptual foundation to understand the language without blind memorization.',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-[#00c3ff] uppercase tracking-wider">Modular Structure</div>
              <h4 className="text-base font-bold text-white">11 Core Pillars</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                From verb tenses and modals to complex structures such as passive voice, conditionals, and relative clauses.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-[#00c3ff] uppercase tracking-wider">Dynamic Format</div>
              <h4 className="text-base font-bold text-white">Interactive Slides</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Each concept features detailed explanations, grammar formulas, contextual examples, and common mistake breakdowns.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-[#00c3ff] uppercase tracking-wider">Full Availability</div>
              <h4 className="text-base font-bold text-white">Open Access</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                All theory is unlocked from day one so you can review any topic whenever you need it.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#00c3ff]/10 border border-[#00c3ff]/30 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h5 className="text-sm font-bold text-white">Start by exploring the Roadmap</h5>
              <p className="text-xs text-slate-300">Progress topic by topic or review specific concepts in the study slides.</p>
            </div>
            <button
              onClick={() => navigate('/app/grammar/roadmap')}
              className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Open Grammar Roadmap</span>
              <FaArrowRight />
            </button>
          </div>
        </div>
      )
    },
    {
      id: 'exercises',
      category: 'Pillar 02 · Training',
      title: 'Adaptive Practice & Listening Comprehension',
      subtitle: 'Test your knowledge with step-by-step exercises and native audio.',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <FaCheckCircle />
                <span>Question-by-Question Exercises</span>
              </div>
              <h4 className="text-lg font-bold text-white">Guided Grammar Practice</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Pick one or multiple topics and solve focused exercises. You can start even without selecting a vocabulary list and get instant explanations for why each answer is right.
              </p>
              <ul className="text-xs text-slate-300 space-y-1.5 pt-2">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Step-by-step navigation with progress tracking.</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Grammar explanations on every mistake.</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-[#00c3ff] text-xs font-bold uppercase tracking-wider">
                <FaHeadphones />
                <span>Phonetic & Auditory Training</span>
              </div>
              <h4 className="text-lg font-bold text-white">Listening Practice</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Listen to native English audio clips and answer comprehension questions. Afterwards, review the interactive transcript and flag difficult words to save them to your error profile.
              </p>
              <ul className="text-xs text-slate-300 space-y-1.5 pt-2">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00c3ff]" />
                  <span>Maximum of 2 plays faithful to the official exam format.</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00c3ff]" />
                  <span>Detection and logging of confusing words.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/app/grammar')}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Go to Grammar Practice</span>
              <FaArrowRight />
            </button>
            <button
              onClick={() => navigate('/app/grammar/traps')}
              className="px-5 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,195,255,0.3)]"
            >
              <span>Train Traps (Easy to Hard)</span>
              <FaArrowRight />
            </button>
            <button
              onClick={() => navigate('/app/games/listening')}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 border border-slate-700 cursor-pointer"
            >
              <FaHeadphones className="text-[#00c3ff]" />
              <span>Go to Listening Practice</span>
            </button>
          </div>
        </div>
      )
    },
    {
      id: 'exam',
      category: 'Pillar 03 · Certification',
      title: 'Cambridge FCE Exam Hub (B2 First)',
      subtitle: 'Realistic mock tests for the official international certification papers.',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">Paper 01</span>
              <h4 className="text-base font-bold text-white">Reading & Use of English</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                All 7 parts: Multiple-choice cloze, Open cloze, Word formation, Key word transformations, Multiple choice, Gapped text, and Multiple matching.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">Paper 02</span>
              <h4 className="text-base font-bold text-white">Writing Paper</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Mandatory essays (Part 1) and articles or reviews (Part 2), with strict 140-190 word tracking and structured evaluation.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">Paper 03</span>
              <h4 className="text-base font-bold text-white">Speaking Test</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Individual interview, photo comparison with phonetic coaching, and collaborative conversational simulation.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-[#07192b] border border-cyan-500/30 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h5 className="text-sm font-bold text-white">Simulate real exam conditions</h5>
              <p className="text-xs text-slate-300">Measure your score and adapt to official Cambridge B2 First timing.</p>
            </div>
            <button
              onClick={() => navigate('/app/exam')}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer hover:brightness-110"
            >
              <span>Open Exam Hub</span>
              <FaArrowRight />
            </button>
          </div>
        </div>
      )
    },
    {
      id: 'vocabulary',
      category: 'Pillar 04 · Retention',
      title: 'Smart Vocabulary & Retention Games',
      subtitle: 'Turn passive vocabulary into active recall through visual memory and spaced repetition.',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <div className="text-xs font-bold text-[#00c3ff]">Your Lists</div>
              <h5 className="text-sm font-bold text-white">Topic Organization</h5>
              <p className="text-xs text-slate-400">Create collections by topic or difficulty and track your word count in real time.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <div className="text-xs font-bold text-[#00c3ff]">Visual Memory</div>
              <h5 className="text-sm font-bold text-white">Image Association</h5>
              <p className="text-xs text-slate-400">Associate concepts with high-quality images for stronger cognitive retention.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <div className="text-xs font-bold text-[#00c3ff]">Flashcards</div>
              <h5 className="text-sm font-bold text-white">Spaced Repetition</h5>
              <p className="text-xs text-slate-400">Fast randomized repetition flashcards to lock words into long-term memory.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
              <div className="text-xs font-bold text-[#00c3ff]">Synonyms & Hangman</div>
              <h5 className="text-sm font-bold text-white">Lexical Range</h5>
              <p className="text-xs text-slate-400">Interactive challenges to train spelling and vocabulary richness.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/app/lists')}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 border border-slate-700 cursor-pointer"
            >
              <FaListUl className="text-[#00c3ff]" />
              <span>View My Lists</span>
            </button>
            <button
              onClick={() => navigate('/app/create-word')}
              className="px-5 py-2.5 rounded-xl bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] font-bold text-xs uppercase tracking-wider transition-all border border-[#00c3ff]/40 cursor-pointer"
            >
              <span>Add Vocabulary</span>
            </button>
          </div>
        </div>
      )
    },
    {
      id: 'tools',
      category: 'Support & Metrics',
      title: 'Support Tools & Performance Analytics',
      subtitle: 'Use the built-in tools to resolve doubts and measure your real progress.',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#00c3ff]/10 text-[#00c3ff] flex items-center justify-center text-base">
                <FaSearch />
              </div>
              <h4 className="text-base font-bold text-white">Global Dictionary</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Look up any English term to see its part of speech, CEFR level (A1-C2), exact definitions, and phonetic pronunciation.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#00c3ff]/10 text-[#00c3ff] flex items-center justify-center text-base">
                <FaVolumeUp />
              </div>
              <h4 className="text-base font-bold text-white">Pronunciation Studio</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Enter any phrase or long text to hear native British or American pronunciation at controlled speed.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-[#00c3ff]/10 text-[#00c3ff] flex items-center justify-center text-base">
                <FaChartLine />
              </div>
              <h4 className="text-base font-bold text-white">Error Profile & Streak</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Monitor your weekly activity curve, accuracy percentage per game, and the words or structures you struggle with most.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/app/statistics')}
              className="px-5 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>View My Statistics</span>
              <FaArrowRight />
            </button>
            <button
              onClick={() => navigate('/app/dictionary')}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all border border-slate-700 cursor-pointer"
            >
              <span>Open Dictionary</span>
            </button>
          </div>
        </div>
      )
    },
    {
      id: 'daily_routine',
      category: 'Study Plan · Daily',
      title: 'Suggested Daily Routine: 30 High-Impact Minutes',
      subtitle: 'Consistency beats intensity: one balanced session each day guarantees steady progress.',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 relative overflow-hidden">
              <div className="text-xs font-black text-[#00c3ff] uppercase tracking-wider flex items-center gap-1.5">
                <FaClock />
                <span>Minutes 00 to 08</span>
              </div>
              <h4 className="text-base font-bold text-white">1. Focused Theory</h4>
              <p className="text-xs text-slate-400">
                Open 1 concept from the Grammar Roadmap. Read the rules, examine examples, and review common mistakes on the slides.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 relative overflow-hidden">
              <div className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <FaClock />
                <span>Minutes 08 to 18</span>
              </div>
              <h4 className="text-base font-bold text-white">2. Guided Practice</h4>
              <p className="text-xs text-slate-400">
                Complete an exercise session on the studied topic or finish 1 Reading section (Parts 1, 2, or 4).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 relative overflow-hidden">
              <div className="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                <FaClock />
                <span>Minutes 18 to 24</span>
              </div>
              <h4 className="text-base font-bold text-white">3. Active Listening</h4>
              <p className="text-xs text-slate-400">
                Do 1 Listening Practice exercise or train phonetics by repeating native phrases aloud.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 relative overflow-hidden">
              <div className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <FaClock />
                <span>Minutes 24 to 30</span>
              </div>
              <h4 className="text-base font-bold text-white">4. Vocabulary Review</h4>
              <p className="text-xs text-slate-400">
                Review 10 words with spaced-repetition Flashcards or play a round of Visual Memory to wrap up.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-300 flex items-center gap-3">
            <FaLightbulb className="text-[#00c3ff] text-xl shrink-0" />
            <span>
              <strong>Golden Tip:</strong> If you only have 15 minutes on a busy day, prioritize 5 minutes of theory and 10 minutes of exercises. Don't break your daily streak.
            </span>
          </div>
        </div>
      )
    },
    {
      id: 'roadmap_12_weeks',
      category: 'Study Plan · Weekly',
      title: '12-Week Schedule Toward Cambridge B2 First',
      subtitle: 'A strategic quarterly path to progress from core grammar to the official exam.',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-[#00c3ff]/10 text-[#00c3ff] text-xs font-black uppercase tracking-wider border border-[#00c3ff]/30">
                  Weeks 01 to 04
                </span>
                <FaCalendarAlt className="text-[#00c3ff]" />
              </div>
              <h4 className="text-lg font-bold text-white">Phase 1: Solid Foundations</h4>
              <ul className="text-xs text-slate-300 space-y-2">
                <li>• Master Pillars 1 to 4 of the Grammar Roadmap (Verb tenses and sentence structures).</li>
                <li>• Build your first 3 thematic vocabulary lists (20-30 words each).</li>
                <li>• Complete Listening Practice sessions twice a week.</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-black uppercase tracking-wider border border-emerald-500/30">
                  Weeks 05 to 08
                </span>
                <FaCalendarAlt className="text-emerald-400" />
              </div>
              <h4 className="text-lg font-bold text-white">Phase 2: B2 Structures & Collocations</h4>
              <ul className="text-xs text-slate-300 space-y-2">
                <li>• Complete Pillars 5 to 8 (Modals, passive voice, conditionals, and relative clauses).</li>
                <li>• Start Cambridge Reading & Use of English (Parts 1, 2, 3, and 4).</li>
                <li>• Eliminate recurring linguistic traps in your error profile.</li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 text-xs font-black uppercase tracking-wider border border-cyan-500/30">
                  Weeks 09 to 12
                </span>
                <FaCalendarAlt className="text-cyan-300" />
              </div>
              <h4 className="text-lg font-bold text-white">Phase 3: Simulation & Production</h4>
              <ul className="text-xs text-slate-300 space-y-2">
                <li>• Pillars 9 to 11 (Inversion, reported speech, and advanced C1 structures).</li>
                <li>• Write 2 full essays per week in Writing FCE (140-190 words).</li>
                <li>• Complete AI Speaking mock tests with real-time phonetic feedback.</li>
              </ul>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-r from-[#00c3ff]/10 to-emerald-500/10 border border-[#00c3ff]/30 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h5 className="text-base font-bold text-white">You are ready to start today</h5>
              <p className="text-xs text-slate-300">Take the first step by exploring the theory or checking your level in the exam hub.</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/app/grammar/roadmap')}
                className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Go to Roadmap</span>
                <FaArrowRight />
              </button>
              <button
                onClick={() => navigate('/app/dashboard')}
                className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all border border-slate-700 cursor-pointer"
              >
                <span>Back to Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      )
    }
  ];

  const handleNext = useCallback(() => {
    setCurrentSlide((prev) => (prev < slides.length - 1 ? prev + 1 : prev));
  }, [slides.length]);

  const handlePrev = useCallback(() => {
    setCurrentSlide((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev]);

  const current = slides[currentSlide];

  return (
    <div className={`min-h-screen bg-[#071320] text-white font-sans flex flex-col justify-between relative overflow-hidden select-none ${isFullscreen ? 'p-6 md:p-12' : 'pb-12'}`}>

      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Top Header / Presentation Bar */}
      <header className="relative z-20 flex items-center justify-between px-4 md:px-10 py-4 border-b border-[#00c3ff]/20 bg-[#071320]/80 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/app/dashboard')}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs cursor-pointer"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Dashboard
          </button>
          <div className="h-4 w-px bg-slate-800 hidden sm:block" />
          <div className="flex items-center gap-2">
            <FaCompass className="text-[#00c3ff] text-sm" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-white hidden sm:inline">
              MyLex Guide & Study Plan
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-bold text-slate-300">
            Slide <span className="text-[#00c3ff]">{currentSlide + 1}</span> / {slides.length}
          </div>

          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all text-xs cursor-pointer"
          >
            {isFullscreen ? <FaCompress /> : <FaExpand />}
          </button>
        </div>
      </header>

      {/* Progress Line */}
      <div className="w-full bg-slate-900 h-1 relative z-20 overflow-hidden">
        <motion.div
          animate={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
          transition={{ duration: 0.3 }}
          className="h-full bg-gradient-to-r from-[#00c3ff] to-cyan-400"
        />
      </div>

      {/* Main Slide Stage */}
      <main className="w-full max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10 flex-1 flex flex-col justify-center relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="p-6 md:p-10 rounded-[32px] bg-[#0e0c1d]/80 backdrop-blur-xl border border-[#00c3ff]/30 shadow-[0_0_40px_rgba(0,195,255,0.08)] flex flex-col justify-between min-h-[460px] md:min-h-[520px]"
          >
            {/* Slide Header */}
            <div className="border-b border-slate-800/80 pb-5 mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-[#00c3ff] text-[10px] md:text-xs font-black uppercase tracking-wider mb-2">
                <FaLayerGroup />
                <span>{current.category}</span>
              </div>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                {current.title}
              </h2>
              <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
                {current.subtitle}
              </p>
            </div>

            {/* Slide Body */}
            <div className="flex-1 flex flex-col justify-center">
              {current.render()}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Interactive Presentation Navigation */}
      <footer className="relative z-20 w-full max-w-6xl mx-auto px-4 md:px-8 pt-2 pb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Slide Indicator Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1 custom-scrollbar">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentSlide
                  ? 'w-8 bg-[#00c3ff]'
                  : 'w-2 bg-slate-800 hover:bg-slate-700'
              }`}
              title={`Go to: ${s.title}`}
            />
          ))}
        </div>

        {/* Stepper Buttons */}
        <div className="flex items-center gap-3">
          <button
            disabled={currentSlide === 0}
            onClick={handlePrev}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 disabled:opacity-40 disabled:cursor-not-allowed font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
          >
            <FaArrowLeft className="text-xs" />
            <span>Previous</span>
          </button>

          <button
            disabled={currentSlide === slides.length - 1}
            onClick={handleNext}
            className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Next</span>
            <FaArrowRight className="text-xs" />
          </button>
        </div>
      </footer>
    </div>
  );
}
