import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCookieBite } from 'react-icons/fa';

const CONSENT_KEY = 'mylex_cookie_consent';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  const handleAcknowledge = () => {
    try {
      localStorage.setItem(CONSENT_KEY, new Date().toISOString());
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[200] flex justify-center pointer-events-none">
      <div className="w-full max-w-4xl bg-[#0e0c1d]/95 backdrop-blur-xl border border-[#00c3ff]/30 rounded-2xl p-4 sm:p-5 shadow-[0_10px_40px_rgba(0,0,0,0.7)] pointer-events-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#00c3ff]/15 border border-[#00c3ff]/30 text-[#00c3ff] flex items-center justify-center shrink-0 mt-0.5">
            <FaCookieBite size={16} />
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            MyLex uses strictly necessary authentication cookies (`access_token`, `refresh_token`) and local browser storage to save your language and TTS voice preferences. No advertising or cross-site tracking cookies are used. Read our{' '}
            <Link to="/cookies" className="text-[#00c3ff] hover:underline font-bold">
              Cookies Policy
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-[#00c3ff] hover:underline font-bold">
              Privacy Policy
            </Link>.
          </p>
        </div>

        <button
          onClick={handleAcknowledge}
          className="px-5 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shrink-0 cursor-pointer self-end sm:self-center"
        >
          Accept Essential
        </button>
      </div>
    </div>
  );
}
