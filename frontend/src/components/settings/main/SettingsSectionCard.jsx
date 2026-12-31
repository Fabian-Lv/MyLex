import { motion } from 'framer-motion';
import { FaChevronRight } from 'react-icons/fa';

export default function SettingsSectionCard({ section, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-[#0e0c1d] border border-white/5 rounded-3xl overflow-hidden"
    >
      <div className="px-6 py-4 bg-white/5 border-b border-white/5 flex items-center gap-3">
        <span className="text-[#00c3ff]">{section.icon}</span>
        <h3 className="font-bold text-white text-sm uppercase tracking-widest">{section.title}</h3>
      </div>
      <div className="p-2">
        {section.items.map((item, itemIdx) => (
          <div
            key={itemIdx}
            className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group"
          >
            <div>
              <h4 className="text-white font-bold">{item.label}</h4>
              <p className="text-xs text-[#a0a0a0]">{item.desc}</p>
            </div>

            {item.type === 'select' ? (
              <select
                value={item.value}
                onChange={(e) => item.action(e.target.value)}
                className="bg-[#1a182c] border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-[#00c3ff]/50"
              >
                <option value="en">English</option>
                <option value="es">Spanish</option>
              </select>
            ) : (
              <button
                onClick={item.action}
                className="text-[#a0a0a0] group-hover:text-white group-hover:translate-x-1 transition-all cursor-pointer"
              >
                <FaChevronRight />
              </button>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
