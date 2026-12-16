import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import {
  FaBookOpen,
  FaPenFancy,
  FaHeadphones,
  FaMicrophone,
  FaArrowRight,
  FaClock,
  FaCheckCircle
} from 'react-icons/fa';

export default function ExamMenu() {
  const navigate = useNavigate();

  const examSections = [
    {
      id: 'reading',
      title: 'Reading & Use of English',
      duration: '1 hr 15 mins',
      desc: '7 parts covering collocations, open cloze, word transformations, gapped texts, and comprehension.',
      icon: FaBookOpen,
      color: 'from-blue-600 to-cyan-500',
      badge: 'Parts 1 – 7',
      subparts: [
        { part: 1, name: 'Part 1: Multiple-choice cloze' },
        { part: 2, name: 'Part 2: Open cloze' },
        { part: 3, name: 'Part 3: Word formation' },
        { part: 4, name: 'Part 4: Key word transformations' },
        { part: 5, name: 'Part 5: Multiple choice' },
        { part: 6, name: 'Part 6: Gapped text' },
        { part: 7, name: 'Part 7: Multiple matching' }
      ],
      route: (part) => `/app/exam/reading/${part}`
    },
    {
      id: 'writing',
      title: 'Writing Paper',
      duration: '1 hr 20 mins',
      desc: 'Part 1 mandatory Essay + Part 2 choice of Article, Email, Review, or Report with vocabulary constraints (140-190 words).',
      icon: FaPenFancy,
      color: 'from-purple-600 to-indigo-500',
      badge: 'Parts 1 & 2',
      subparts: [
        { part: 1, name: 'Part 1: Mandatory Essay' },
        { part: 2, name: 'Part 2: Article / Email / Review / Report' }
      ],
      route: (part) => `/app/exam/writing?part=${part}`
    },
    {
      id: 'listening',
      title: 'Listening Paper',
      duration: '40 mins',
      desc: '4 parts with native audio playback (strictly 2 listens max), full transcript review, and auditory error tracking.',
      icon: FaHeadphones,
      color: 'from-teal-600 to-cyan-500',
      badge: 'Parts 1 – 4',
      subparts: [
        { part: 1, name: 'Part 1: 8 Short Extracts' },
        { part: 2, name: 'Part 2: Sentence Completion (10 Gaps)' },
        { part: 3, name: 'Part 3: Multiple Matching (5 Speakers)' },
        { part: 4, name: 'Part 4: Long Interview / Monologue' }
      ],
      route: (part) => `/app/exam/listening/${part}`
    },
    {
      id: 'speaking',
      title: 'Speaking Test',
      duration: '14 mins',
      desc: 'Interview, photo comparison with Spanish phonetic coaching, collaborative diagram task with simulated AI partner.',
      icon: FaMicrophone,
      color: 'from-rose-600 to-pink-500',
      badge: 'Parts 1 – 4',
      subparts: [
        { part: 1, name: 'Part 1: Interview' },
        { part: 2, name: 'Part 2: Long Turn (Photos & Spanish Phonetics)' },
        { part: 3, name: 'Part 3 & 4: Collaborative Task & Discussion' }
      ],
      route: (part) => `/app/exam/speaking/${part}`
    }
  ];

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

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

        <div className="flex items-center gap-3">
          <h1 className="text-xl md:text-2xl font-extrabold drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] flex items-center gap-2">
            Cambridge B2 <span className="text-[#00c3ff]">First (FCE)</span> Practice
          </h1>
        </div>

        <div className="w-24 hidden md:block" />
      </header>

      {/* Content */}
      <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-8">
        <p className="text-sm text-gray-300 max-w-2xl leading-relaxed">
          Practice every section using curated questions from the database bank or generate adaptive exercises tailored to your vocabulary and error history.
        </p>

        {/* Paper Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {examSections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <motion.div
                key={sec.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="rounded-3xl bg-[#0f172a]/80 border border-slate-700/60 shadow-xl overflow-hidden flex flex-col justify-between hover:border-[#00c3ff]/60 transition-all hover:shadow-[0_0_25px_rgba(0,195,255,0.15)] group"
              >
                {/* Header & Description */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <Icon className="text-4xl text-[#00c3ff] group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {sec.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-[#00c3ff] transition-colors">
                      {sec.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mt-1">
                      <FaClock className="text-[#00c3ff]" />
                      <span>{sec.duration}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {sec.desc}
                  </p>
                </div>

                {/* Subparts Quick Links */}
                <div className="p-4 bg-slate-900/60 border-t border-slate-800/80 space-y-1.5">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-2 pb-1">
                    Select Section to Practice
                  </div>
                  {sec.subparts.map((sub, sIdx) => (
                    <button
                      key={sIdx}
                      onClick={() => navigate(sec.route(sub.part))}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-300 hover:text-white hover:bg-[#00c3ff]/10 hover:border-[#00c3ff]/30 border border-transparent transition-all flex items-center justify-between group/sub"
                    >
                      <span className="truncate pr-2">{sub.name}</span>
                      <FaArrowRight className="text-[10px] text-slate-500 group-hover/sub:text-[#00c3ff] group-hover/sub:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Non-affiliation Trademark Disclaimer */}
        <p className="text-[11px] text-slate-500 text-center pt-4 border-t border-white/5">
          Independent practice simulation modeled on B2 First formats. Not affiliated with, sponsored by, or endorsed by Cambridge University Press &amp; Assessment.
        </p>
      </div>
    </div>
  );
}
