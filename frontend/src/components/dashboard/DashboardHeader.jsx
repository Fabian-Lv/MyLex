import React from 'react';
import { motion } from 'framer-motion';
import { FaCog, FaSignOutAlt, FaFire } from 'react-icons/fa';

export default function DashboardHeader({ user, logout, navigate, stats }) {
  return (
    <header className="text-center mb-8 md:mb-12">
      <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-4">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[2.2rem] md:text-5xl font-extrabold text-white drop-shadow-[0_0_10px_rgba(0,195,255,0.5)]"
        >
          Welcome back, <span className="text-[#00c3ff]">{user?.full_name || user?.username}</span>
        </motion.h1>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/app/settings')}
            className="p-3 rounded-full bg-white/5 border border-white/10 text-[#a0a0a0] hover:text-[#00c3ff] hover:border-[#00c3ff]/30 transition-all shadow-lg cursor-pointer"
            title="Settings"
          >
            <FaCog size={20} />
          </button>
          <button
            onClick={() => { logout(); navigate('/app/login'); }}
            className="p-3 rounded-full bg-white/5 border border-white/10 text-[#a0a0a0] hover:bg-white hover:text-black transition-all shadow-lg cursor-pointer"
            title="Log Out"
          >
            <FaSignOutAlt size={20} />
          </button>
        </div>
      </div>

      <div className="flex justify-center mt-8 text-left">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm bg-[#0e0c1d]/60 backdrop-blur-md border border-[#00c3ff]/20 rounded-[24px] px-7 py-5 shadow-xl flex items-center justify-between"
        >
          <div>
            <h3 className="text-[#00c3ff] font-bold uppercase tracking-widest text-xs mb-1.5">Current Streak</h3>
            <p className="text-3xl font-black text-white">{stats?.streak || 0} Days</p>
          </div>
          <FaFire className="text-[#00c3ff] opacity-60" size={38} />
        </motion.div>
      </div>
    </header>
  );
}
