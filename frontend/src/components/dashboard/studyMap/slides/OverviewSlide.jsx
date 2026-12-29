import { FaBookOpen, FaCheckCircle, FaPenNib, FaListUl } from 'react-icons/fa';

const PILLARS = [
  {
    icon: FaBookOpen,
    iconBg: 'bg-[#00c3ff]/10 text-[#00c3ff]',
    labelClass: 'text-[#00c3ff]',
    pillar: 'Pillar 01',
    title: 'Theory & Grammar',
    description: '11 pillars from A1 to C2 explained step-by-step with rules, slides, and clear examples.'
  },
  {
    icon: FaCheckCircle,
    iconBg: 'bg-emerald-500/10 text-emerald-400',
    labelClass: 'text-emerald-400',
    pillar: 'Pillar 02',
    title: 'Guided Practice',
    description: 'Interactive exercises with common trap detection and listening comprehension.'
  },
  {
    icon: FaPenNib,
    iconBg: 'bg-cyan-500/10 text-cyan-300',
    labelClass: 'text-cyan-300',
    pillar: 'Pillar 03',
    title: 'Cambridge Exam',
    description: 'Official B2 First mock tests: Reading (Parts 1-7), Writing, and Speaking with AI phonetics.'
  },
  {
    icon: FaListUl,
    iconBg: 'bg-slate-700/30 text-slate-300',
    labelClass: 'text-slate-300',
    pillar: 'Pillar 04',
    title: 'Lexical Retention',
    description: 'Custom word lists, real-image association, and spaced-repetition vocabulary games.'
  }
];

export default function OverviewSlide() {
  return (
    <div className="space-y-6">
      <p className="text-sm md:text-base text-slate-300 leading-relaxed">
        MyLex combines four complementary pillars to ensure every structure you study conceptually is transferred into long-term memory and real spoken and written production.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.pillar} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center text-lg`}>
                <Icon />
              </div>
              <span className={`text-[10px] font-black uppercase tracking-wider ${item.labelClass}`}>{item.pillar}</span>
              <h4 className="text-base font-bold text-white">{item.title}</h4>
              <p className="text-xs text-slate-400">{item.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
