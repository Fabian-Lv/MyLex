import OverviewSlide from './OverviewSlide';
import TheorySlide from './TheorySlide';
import ExercisesSlide from './ExercisesSlide';
import ExamSlide from './ExamSlide';
import VocabularySlide from './VocabularySlide';
import ToolsSlide from './ToolsSlide';
import DailyRoutineSlide from './DailyRoutineSlide';
import Roadmap12WeeksSlide from './Roadmap12WeeksSlide';

export const studyMapSlides = [
  {
    id: 'overview',
    category: 'Overview',
    title: 'MyLex Comprehensive Learning Map',
    subtitle: 'Your complete learning architecture to achieve fluency and pass the Cambridge B2 First exam.',
    Component: OverviewSlide
  },
  {
    id: 'theory',
    category: 'Pillar 01 · Foundations',
    title: 'Grammar Roadmap: Master Theory from A1 to C2',
    subtitle: 'The conceptual foundation to understand the language without blind memorization.',
    Component: TheorySlide
  },
  {
    id: 'exercises',
    category: 'Pillar 02 · Training',
    title: 'Adaptive Practice & Listening Comprehension',
    subtitle: 'Test your knowledge with step-by-step exercises and native audio.',
    Component: ExercisesSlide
  },
  {
    id: 'exam',
    category: 'Pillar 03 · Certification',
    title: 'Cambridge FCE Exam Hub (B2 First)',
    subtitle: 'Realistic mock tests for the official international certification papers.',
    Component: ExamSlide
  },
  {
    id: 'vocabulary',
    category: 'Pillar 04 · Retention',
    title: 'Smart Vocabulary & Retention Games',
    subtitle: 'Turn passive vocabulary into active recall through visual memory and spaced repetition.',
    Component: VocabularySlide
  },
  {
    id: 'tools',
    category: 'Support & Metrics',
    title: 'Support Tools & Performance Analytics',
    subtitle: 'Use the built-in tools to resolve doubts and measure your real progress.',
    Component: ToolsSlide
  },
  {
    id: 'daily_routine',
    category: 'Study Plan · Daily',
    title: 'Suggested Daily Routine: 30 High-Impact Minutes',
    subtitle: 'Consistency beats intensity: one balanced session each day guarantees steady progress.',
    Component: DailyRoutineSlide
  },
  {
    id: 'roadmap_12_weeks',
    category: 'Study Plan · Weekly',
    title: '12-Week Schedule Toward Cambridge B2 First',
    subtitle: 'A strategic quarterly path to progress from core grammar to the official exam.',
    Component: Roadmap12WeeksSlide
  }
];
