import {
  FaBookOpen,
  FaPenFancy,
  FaHeadphones,
  FaMicrophone
} from 'react-icons/fa';

export const examSections = [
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
