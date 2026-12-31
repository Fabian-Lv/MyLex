import { motion } from 'framer-motion';
import { FaArrowRight, FaClock } from 'react-icons/fa';

export default function ExamSectionCard({ section, index, onNavigate }) {
  const Icon = section.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="rounded-3xl bg-[#0f172a]/80 border border-slate-700/60 shadow-xl overflow-hidden flex flex-col justify-between hover:border-[#00c3ff]/60 transition-all hover:shadow-[0_0_25px_rgba(0,195,255,0.15)] group"
    >
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <Icon className="text-4xl text-[#00c3ff] group-hover:scale-110 transition-transform duration-300" />
          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            {section.badge}
          </span>
        </div>

        <div>
          <h3 className="text-xl font-bold text-white group-hover:text-[#00c3ff] transition-colors">
            {section.title}
          </h3>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mt-1">
            <FaClock className="text-[#00c3ff]" />
            <span>{section.duration}</span>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          {section.desc}
        </p>
      </div>

      <div className="p-4 bg-slate-900/60 border-t border-slate-800/80 space-y-1.5">
        <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-2 pb-1">
          Select Section to Practice
        </div>
        {section.subparts.map((sub) => (
          <button
            key={sub.part}
            onClick={() => onNavigate(section.route(sub.part))}
            className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-300 hover:text-white hover:bg-[#00c3ff]/10 hover:border-[#00c3ff]/30 border border-transparent transition-all flex items-center justify-between group/sub"
          >
            <span className="truncate pr-2">{sub.name}</span>
            <FaArrowRight className="text-[10px] text-slate-500 group-hover/sub:text-[#00c3ff] group-hover/sub:translate-x-0.5 transition-all" />
          </button>
        ))}
      </div>
    </motion.div>
  );
}
