import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHome, FaArrowLeft } from 'react-icons/fa';
import sleepingSvg from '../../assets/icons/sleeping.svg';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-15%] left-[-10%] w-[45%] h-[45%] bg-[#00c3ff]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[45%] h-[45%] bg-[#00c3ff]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full bg-[#0e0c1d]/80 backdrop-blur-xl border border-[#00c3ff]/25 rounded-[32px] p-8 md:p-10 text-center shadow-2xl space-y-6">
        <div className="flex justify-center">
          <img
            src={sleepingSvg}
            alt="404 Sleeping Mascot"
            className="w-52 h-52 rounded-3xl border-2 border-[#00c3ff]/30 shadow-[0_0_35px_rgba(0,195,255,0.2)] object-cover"
          />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#00c3ff]/15 border border-[#00c3ff]/30 text-[#00c3ff] text-xs font-black uppercase tracking-widest">
            Error 404
          </span>
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm text-[#a0a0a0] leading-relaxed">
            Looks like this page is fast asleep or does not exist. Let&apos;s get you back to your study session.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <FaArrowLeft />
            <span>Go Back</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/app/dashboard')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <FaHome />
            <span>Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
}
