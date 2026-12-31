import { FaBookOpen, FaPencilAlt, FaBullseye, FaExclamationTriangle } from 'react-icons/fa';

const TOPIC_TABS = [
  { id: 'theory', label: 'Theory', Icon: FaBookOpen },
  { id: 'study', label: 'Exercises', Icon: FaPencilAlt },
  { id: 'practice', label: 'Practice', Icon: FaBullseye },
  { id: 'errors', label: 'My Errors', Icon: FaExclamationTriangle }
];

export default function TopicTabBar({ activeTab, onSwitchTab }) {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-8 pt-6 relative z-10">
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl max-w-xl mx-auto">
        {TOPIC_TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onSwitchTab(id)}
              className={`flex-1 py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isActive
                  ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)]'
                  : id === 'errors'
                  ? 'text-slate-400 hover:text-[#00c3ff]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
