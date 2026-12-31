import { motion } from 'framer-motion';
import { FaUserCircle } from 'react-icons/fa';
import mylexLogo from '../../../assets/icons/logo.png';

export default function SpeakingStarterSelector({
  user,
  onPartnerFirst,
  onUserFirst
}) {
  const avatarUrl = user?.profile?.avatar_url || user?.avatar;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-2xl bg-slate-900/90 border border-[#00c3ff]/30 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <div>
        <h3 className="text-sm md:text-base font-extrabold text-white">
          Who should start the conversation?
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Read the options above, then let the AI partner open or record your first turn.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onPartnerFirst}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer inline-flex items-center gap-2.5"
        >
          <img src={mylexLogo} alt="MyLex" className="w-6 h-6 object-contain rounded-md bg-slate-950/15 p-0.5" />
          <span>Let Partner Speak First</span>
        </button>
        <button
          type="button"
          onClick={onUserFirst}
          className="px-5 py-2.5 rounded-xl bg-slate-800 border border-[#00c3ff]/40 text-[#00c3ff] hover:bg-[#00c3ff]/10 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-2.5"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user?.name || 'User'}
              className="w-6 h-6 rounded-full object-cover border border-[#00c3ff]/50"
            />
          ) : (
            <FaUserCircle className="w-5 h-5 text-[#00c3ff]" />
          )}
          <span>I&apos;ll Speak First</span>
        </button>
      </div>
    </motion.div>
  );
}
