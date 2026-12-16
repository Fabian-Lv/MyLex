import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaHome, FaListUl, FaChartLine,
  FaUserCircle, FaCog, FaSignOutAlt, FaChevronDown,
  FaPlusCircle, FaComments, FaGlobe, FaUsers, FaSearch, FaBars, FaTimes, FaStar, FaCheckCircle, FaEye, FaEyeSlash, FaCrown
} from 'react-icons/fa';
import { useNavbar } from '../../hooks/common/useNavbar';
import logoImg from '../../assets/icons/logo.png';
import aiLogoImg from '../../assets/icons/ai.png';

export default function Navbar() {
  const [isNavbarHidden, setIsNavbarHidden] = useState(false);
  const communityRef = useRef(null);
  const vocabularyRef = useRef(null);
  const profileRef = useRef(null);

  const {
    user,
    navigate,
    isProfileOpen,
    setIsProfileOpen,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    isCommunityOpen,
    setIsCommunityOpen,
    isVocabularyOpen,
    setIsVocabularyOpen,
    isCommunityActive,
    isVocabularyActive,
    handleLogout,
    isActive
  } = useNavbar();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (communityRef.current && !communityRef.current.contains(event.target)) {
        setIsCommunityOpen(false);
      }
      if (vocabularyRef.current && !vocabularyRef.current.contains(event.target)) {
        setIsVocabularyOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsCommunityOpen(false);
        setIsVocabularyOpen(false);
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [setIsCommunityOpen, setIsVocabularyOpen, setIsProfileOpen]);

  const navLinks = [
    { name: 'Dashboard', path: '/app/dashboard', icon: <FaHome /> },
    { name: 'Exercises', path: '/app/grammar', icon: <FaCheckCircle /> },
    { name: 'Statistics', path: '/app/statistics', icon: <FaChartLine /> },
  ];

  return (
    <>
      {/* Floating Reveal Button when hidden */}
      <AnimatePresence>
        {isNavbarHidden && (
          <motion.button
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={() => setIsNavbarHidden(false)}
            title="Show Navigation Bar"
            aria-label="Show Navigation Bar"
            className="fixed top-3 left-4 z-[101] w-9 h-9 rounded-full bg-[#0e0c1d]/90 backdrop-blur-md border border-[#00c3ff]/50 text-[#00c3ff] hover:bg-[#00c3ff]/20 shadow-[0_4px_20px_rgba(0,195,255,0.25)] flex items-center justify-center cursor-pointer transition-all active:scale-95"
          >
            <FaEyeSlash size={14} />
          </motion.button>
        )}
      </AnimatePresence>

      <motion.nav
        initial={false}
        animate={{
          y: isNavbarHidden ? -90 : 0,
          opacity: isNavbarHidden ? 0 : 1
        }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 w-full z-[100] px-4 py-3"
        style={{ pointerEvents: isNavbarHidden ? 'none' : 'auto' }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between bg-[#0e0c1d]/60 backdrop-blur-xl border border-white/10 rounded-2xl px-4 sm:px-6 py-2 shadow-2xl">

        <div className="flex items-center gap-3">
          {/* Mobile Hamburger Button */}
          <button
            className="md:hidden text-white p-2 -ml-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>

          {/* Logo Section */}
          <Link to="/app/dashboard" className="flex items-center gap-2.5 group">
            {user?.subscription_tier === 'premium' ? (
              <div className="relative">
                <img
                  src={aiLogoImg}
                  alt="MyLex Premium"
                  className="w-8 h-8 rounded-xl object-cover border border-amber-400/70 shadow-[0_0_12px_rgba(251,191,36,0.45)]"
                />
                <FaCrown className="absolute -top-1.5 -right-1.5 text-amber-400 text-[10px] drop-shadow" />
              </div>
            ) : (
              <img
                src={logoImg}
                alt="MyLex"
                className="w-8 h-8 rounded-xl object-cover border border-[#00c3ff]/30"
              />
            )}
            <div className="flex flex-col leading-none">
              <span className="text-xl font-black tracking-tighter text-white">
                MY<span className={user?.subscription_tier === 'premium' ? 'text-amber-400' : 'text-[#00c3ff]'}>LEX</span>
              </span>
              {user?.subscription_tier === 'premium' && (
                <span className="text-[9px] font-black uppercase tracking-[0.22em] text-amber-400 mt-0.5">
                  Premium
                </span>
              )}
            </div>
          </Link>

          {/* Hide Navbar Toggle Button */}
          <button
            onClick={() => setIsNavbarHidden(true)}
            title="Hide Navigation Bar"
            aria-label="Hide Navigation Bar"
            className="w-7 h-7 rounded-full bg-white/5 border border-white/15 hover:border-[#00c3ff]/60 hover:bg-[#00c3ff]/15 text-[#00c3ff] flex items-center justify-center transition-all cursor-pointer active:scale-95"
          >
            <FaEye size={12} />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${isActive(link.path)
                ? 'bg-[#00c3ff]/10 text-[#00c3ff] border border-[#00c3ff]/20'
                : 'text-[#a0a0a0] hover:text-white hover:bg-white/5'
                }`}
            >
              <span className={isActive(link.path) ? 'text-[#00c3ff]' : 'text-[#a0a0a0]'}>
                {link.icon}
              </span>
              {link.name}
            </Link>
          ))}

          {/* Community Dropdown */}
          <div ref={communityRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsVocabularyOpen(false);
                setIsProfileOpen(false);
                setIsCommunityOpen((prev) => !prev);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 cursor-pointer ${isCommunityActive
                ? 'bg-[#00c3ff]/10 text-[#00c3ff] border border-[#00c3ff]/20'
                : 'text-[#a0a0a0] hover:text-white hover:bg-white/5'
                }`}
            >
              <span className={isCommunityActive ? 'text-[#00c3ff]' : 'text-[#a0a0a0]'}>
                <FaGlobe />
              </span>
              Community
              <FaChevronDown className={`text-[10px] transition-transform duration-300 ${isCommunityOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {isCommunityOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-3 w-56 z-50 bg-[#0e0c1d] border border-white/10 rounded-2xl p-2 shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden"
                >
                  <button
                    onClick={() => { setIsCommunityOpen(false); navigate('/app/friends'); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                  >
                    <FaUsers className="text-[#00c3ff]" /> Friends
                  </button>
                  <button
                    onClick={() => { setIsCommunityOpen(false); navigate('/app/search'); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                  >
                    <FaSearch className="text-[#00c3ff]" /> Search Users
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Vocabulary Dropdown */}
          <div ref={vocabularyRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsCommunityOpen(false);
                setIsProfileOpen(false);
                setIsVocabularyOpen((prev) => !prev);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 cursor-pointer ${isVocabularyActive
                ? 'bg-[#00c3ff]/10 text-[#00c3ff] border border-[#00c3ff]/20'
                : 'text-[#a0a0a0] hover:text-white hover:bg-white/5'
                }`}
            >
              <span className={isVocabularyActive ? 'text-[#00c3ff]' : 'text-[#a0a0a0]'}>
                <FaListUl />
              </span>
              Vocabulary
              <FaChevronDown className={`text-[10px] transition-transform duration-300 ${isVocabularyOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {isVocabularyOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-3 w-56 z-50 bg-[#0e0c1d] border border-white/10 rounded-2xl p-2 shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden"
                >
                  <button
                    onClick={() => { setIsVocabularyOpen(false); navigate('/app/lists'); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                  >
                    <FaListUl className="text-[#00c3ff]" /> My Lists
                  </button>
                  <button
                    onClick={() => { setIsVocabularyOpen(false); navigate('/app/create-word'); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                  >
                    <FaPlusCircle className="text-[#00c3ff]" /> Add Word
                  </button>
                  <button
                    onClick={() => { setIsVocabularyOpen(false); navigate('/app/dictionary'); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                  >
                    <FaSearch className="text-[#00c3ff]" /> Dictionary
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Profile Section */}
        <div ref={profileRef} className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsCommunityOpen(false);
              setIsVocabularyOpen(false);
              setIsProfileOpen((prev) => !prev);
            }}
            className="flex items-center gap-3 p-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#00c3ff]/50 transition-all group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#00c3ff]/20 flex items-center justify-center text-[#00c3ff] font-bold border border-[#00c3ff]/30 overflow-hidden">
              {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <FaUserCircle size={20} />}
            </div>
            <div className="text-left hidden sm:block mr-2">
              <div className="mb-1">
                <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                  user?.subscription_tier === 'premium' 
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black'
                    : user?.subscription_tier === 'pro'
                    ? 'bg-gradient-to-r from-[#00c3ff] to-blue-600 text-white shadow-[0_0_10px_rgba(0,195,255,0.3)]'
                    : 'bg-white/10 text-[#a0a0a0]'
                }`}>
                  {user?.subscription_tier || 'Free'}
                </span>
              </div>
              <p className="text-xs font-black text-white truncate max-w-[80px]">{user?.full_name || 'My Profile'}</p>
            </div>
            <FaChevronDown className={`text-[#a0a0a0] text-[10px] transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isProfileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-full mt-3 w-56 z-50 bg-[#0e0c1d] border border-white/10 rounded-2xl p-2 shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-white/5 mb-2">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[10px] font-bold text-[#00c3ff] uppercase tracking-widest">Account Info</p>
                    <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                      user?.subscription_tier === 'premium' 
                        ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black'
                        : user?.subscription_tier === 'pro'
                        ? 'bg-gradient-to-r from-[#00c3ff] to-blue-600 text-white shadow-[0_0_10px_rgba(0,195,255,0.3)]'
                        : 'bg-white/10 text-[#a0a0a0]'
                    }`}>
                      {user?.subscription_tier || 'Free'}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#a0a0a0] truncate">{user?.email}</p>
                </div>

                <button
                  onClick={() => { setIsProfileOpen(false); navigate('/app/profile'); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                >
                  <FaUserCircle className="text-[#00c3ff]" /> Profile
                </button>

                <button
                  onClick={() => { setIsProfileOpen(false); navigate('/app/premium'); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#00c3ff] hover:text-white hover:bg-[#00c3ff]/10 rounded-xl transition-all cursor-pointer"
                >
                  <FaStar className="text-[#00c3ff]" /> Premium Plans
                </button>

                <button
                  onClick={() => { setIsProfileOpen(false); navigate('/app/settings'); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                >
                  <FaCog className="text-[#a0a0a0]" /> Settings
                </button>

                <div className="my-2 border-t border-white/5"></div>

                <button
                  onClick={() => { setIsProfileOpen(false); handleLogout(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer"
                >
                  <FaSignOutAlt /> Log Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#0e0c1d]/95 backdrop-blur-xl border border-white/10 rounded-2xl mt-2 overflow-hidden shadow-2xl"
          >
            <div className="flex flex-col p-4 gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${isActive(link.path)
                    ? 'bg-[#00c3ff]/10 text-[#00c3ff]'
                    : 'text-[#a0a0a0] hover:text-white hover:bg-white/5'
                    }`}
                >
                  {link.icon}
                  {link.name}
                </Link>
              ))}

              <div className="w-full h-px bg-white/10 my-2"></div>
              <p className="text-[10px] text-[#00c3ff] font-bold uppercase tracking-widest px-4 mb-1">Community</p>

              <Link to="/app/friends" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 transition-all">
                <FaUsers className="text-[#00c3ff]" /> Friends
              </Link>
              <Link to="/app/search" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 transition-all">
                <FaSearch className="text-[#00c3ff]" /> Search Users
              </Link>

              <div className="w-full h-px bg-white/10 my-2"></div>
              <p className="text-[10px] text-[#00c3ff] font-bold uppercase tracking-widest px-4 mb-1">Vocabulary</p>

              <Link to="/app/lists" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 transition-all">
                <FaListUl className="text-[#00c3ff]" /> My Lists
              </Link>
              <Link to="/app/create-word" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 transition-all">
                <FaPlusCircle className="text-[#00c3ff]" /> Add Word
              </Link>
              <Link to="/app/dictionary" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 transition-all">
                <FaSearch className="text-[#00c3ff]" /> Dictionary
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </motion.nav>
    </>
  );
}
