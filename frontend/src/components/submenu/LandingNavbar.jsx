import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBars, FaTimes, FaStar } from 'react-icons/fa';

export default function LandingNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { name: 'About', id: 'about' },
    { name: 'Features', id: 'features' },
    { name: 'Extension', id: 'extension' },
    { name: 'Plans', id: 'premium' },
    { name: 'Contact', id: 'contact' },
  ];

  return (
    <nav className={`fixed top-0 left-0 w-full z-[100] px-4 transition-all duration-300 ${isScrolled ? 'py-2 bg-[#0a0820]/90 backdrop-blur-xl shadow-lg border-b border-white/5' : 'py-4 bg-transparent'}`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            className="md:hidden text-white p-2 -ml-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>

          <Link to="/" className="flex items-center gap-2 group">
            <img src="https://i.postimg.cc/wBzYJYKH/logo.png" alt="MyLex Logo" className="w-8 h-8 object-contain" />
            <span className="text-2xl font-black tracking-tighter text-white">
              MY<span className="text-[#00c3ff]">LEX</span>
            </span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className="text-sm font-bold text-[#a0a0a0] hover:text-[#00c3ff] transition-all"
            >
              {link.name}
            </button>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={() => navigate('/app/login')}
            className="px-5 py-2 rounded-xl text-sm font-bold bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-[#00c3ff]/50 transition-all"
          >
            Log In
          </button>
          <button
            onClick={() => scrollToSection('premium')}
            className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-[#00c3ff] to-blue-600 text-black rounded-xl text-sm font-black hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] transition-all hover:scale-105"
          >
            <FaStar />
            Get Started
          </button>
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
            <div className="flex flex-col p-4 gap-4">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className="text-left px-4 py-2 text-sm font-bold text-[#a0a0a0] hover:text-white hover:bg-white/5 rounded-xl transition-all"
                >
                  {link.name}
                </button>
              ))}
              <div className="w-full h-px bg-white/10 my-2"></div>
              <button
                onClick={() => navigate('/app/login')}
                className="w-full px-4 py-3 text-sm font-bold bg-white/5 border border-white/10 text-white hover:bg-white/10 rounded-xl transition-all"
              >
                Log In
              </button>
              <button
                onClick={() => { scrollToSection('premium'); }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-[#00c3ff] to-blue-600 text-black rounded-xl text-sm font-black transition-all"
              >
                <FaStar /> Get Started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
