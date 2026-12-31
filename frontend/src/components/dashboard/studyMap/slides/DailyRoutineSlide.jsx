import { FaClock, FaLightbulb } from 'react-icons/fa';

const ROUTINE_STEPS = [
  {
    time: 'Minutes 00 to 08',
    colorClass: 'text-[#00c3ff]',
    title: '1. Focused Theory',
    description: 'Open 1 concept from the Grammar Roadmap. Read the rules, examine examples, and review common mistakes on the slides.'
  },
  {
    time: 'Minutes 08 to 18',
    colorClass: 'text-emerald-400',
    title: '2. Guided Practice',
    description: 'Complete an exercise session on the studied topic or finish 1 Reading section (Parts 1, 2, or 4).'
  },
  {
    time: 'Minutes 18 to 24',
    colorClass: 'text-cyan-300',
    title: '3. Active Listening',
    description: 'Do 1 Listening Practice exercise or train phonetics by repeating native phrases aloud.'
  },
  {
    time: 'Minutes 24 to 30',
    colorClass: 'text-slate-300',
    title: '4. Vocabulary Review',
    description: 'Review 10 words with spaced-repetition Flashcards or play a round of Visual Memory to wrap up.'
  }
];

export default function DailyRoutineSlide() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {ROUTINE_STEPS.map((step) => (
          <div key={step.title} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 relative overflow-hidden">
            <div className={`text-xs font-black ${step.colorClass} uppercase tracking-wider flex items-center gap-1.5`}>
              <FaClock />
              <span>{step.time}</span>
            </div>
            <h4 className="text-base font-bold text-white">{step.title}</h4>
            <p className="text-xs text-slate-400">{step.description}</p>
          </div>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-300 flex items-center gap-3">
        <FaLightbulb className="text-[#00c3ff] text-xl shrink-0" />
        <span>
          <strong>Golden Tip:</strong> If you only have 15 minutes on a busy day, prioritize 5 minutes of theory and 10 minutes of exercises. Don&apos;t break your daily streak.
        </span>
      </div>
    </div>
  );
}
