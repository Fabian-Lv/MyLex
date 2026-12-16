import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaPlay, FaPuzzlePiece, FaCheck, FaGlobe, FaBrain, FaRocket, FaLinkedin, FaGithub, FaEnvelope, FaChartLine, FaSpinner } from 'react-icons/fa';
import emailjs from '@emailjs/browser';
import LandingNavbar from '../../components/submenu/LandingNavbar';
import { useAuth } from '../../hooks/auth/useAuth';
import { premiumService } from '../../services/premiumService';

import heroVideo from '../../assets/landing/mylex_layout.mov';
import imgAddVocab from '../../assets/landing/menus/add_vocab.png';
import imgListening from '../../assets/landing/menus/listening.png';
import chatRoomImg from '../../assets/landing/menus/chat_room.png';
import imgStats from '../../assets/landing/menus/stats.png';
import phoneTemplate from '../../assets/landing/menus/mobil_plantilla.png';
import extDownloadImg from '../../assets/landing/menus/extension/download.png';
import extLearnImg from '../../assets/landing/menus/extension/learn.png';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeFeature, setActiveFeature] = useState(0);
  const form = useRef();
  const [emailStatus, setEmailStatus] = useState('');
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');

  const handleSubscribe = async (tier) => {
    if (!user) {
      navigate('/app/login');
      return;
    }
    setLoadingPlan(tier);
    try {
      const response = await premiumService.createCheckoutSession(tier, billingCycle);
      if (response.url) {
        window.location.href = response.url;
      }
    } catch (error) {
      console.error("Error creating checkout session:", error);
      alert("There was an error starting checkout.");
      setLoadingPlan(null);
    }
  };

  const features = [
    {
      id: 1,
      title: "Build Your Own Vocabulary",
      description: "Build custom dictionaries. Learn the exact words you need for your career, travels, or studies.",
      img: imgAddVocab,
      icon: <FaPuzzlePiece />
    },
    {
      id: 2,
      title: "Speaking & Exam Practice",
      description: "Prepare for Cambridge B2 First with interactive Reading, Writing, Listening, and Speaking simulations powered by AI feedback.",
      img: chatRoomImg,
      icon: <FaGlobe />
    },
    {
      id: 3,
      title: "Reinforcement Exercises",
      description: "Make sure you never forget what you learn through interactive mini-games like Visual Memory, AI Writing feedback, and Hangman.",
      img: imgListening,
      icon: <FaBrain />
    },
    {
      id: 4,
      title: "Track Your Progress",
      description: "Analyze your daily growth, track your streaks, and measure vocabulary retention with detailed charts.",
      img: imgStats,
      icon: <FaChartLine />
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [features.length]);

  const sendEmail = (e) => {
    e.preventDefault();
    setEmailStatus('Sending...');
    emailjs.sendForm('service_8ci97fq', 'template_9xozxva', form.current, 'onLCdeTgu7toF2scT')
      .then(() => {
        setEmailStatus('Message sent successfully. Thank you for reaching out!');
        e.target.reset();
      }, (error) => {
        setEmailStatus('Error sending message. Please try again later.');
        console.error(error.text);
      });
  };

  return (
    <div className="bg-[#04030e] min-h-screen text-white font-sans overflow-x-hidden selection:bg-[#00c3ff]/30 selection:text-white">
      <LandingNavbar />

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex flex-col items-center justify-start pt-16 lg:pt-24 overflow-hidden bg-[#0a0820]" id="hero">

        <div className="relative z-20 w-full max-w-4xl mx-auto px-6 flex flex-col items-center text-center pointer-events-auto mb-[-60px] md:mb-[-100px]">
          <div className="flex items-center gap-3 mb-4">
            <motion.img
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              src="https://i.postimg.cc/wBzYJYKH/logo.png"
              alt="MyLex Logo"
              className="w-10 h-10 md:w-14 md:h-14"
            />
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-4xl md:text-6xl font-black tracking-tighter drop-shadow-lg"
            >
              MY<span className="text-[#00c3ff]">LEX</span>
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-base md:text-lg text-[#e0e0e0] font-medium leading-relaxed mb-6 max-w-2xl drop-shadow-md"
          >
            Any content on the internet is <span className="text-white font-bold">material to learn languages</span>.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <a href="#about" className="inline-flex items-center gap-3 bg-[#00c3ff] text-black px-6 py-3 rounded-full font-bold text-base hover:scale-105 hover:shadow-[0_0_30px_rgba(0,195,255,0.4)] transition-all">
              Learn More <FaPlay className="text-xs" />
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-10"
        >
          <div className="w-full aspect-video rounded-3xl overflow-hidden">
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            >
              <source src={heroVideo} />
            </video>
          </div>
        </motion.div>

        {/* Ambient Glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[40vh] bg-[#00c3ff]/10 blur-[150px] rounded-full pointer-events-none"></div>
      </section>

      {/* ABOUT SECTION */}
      <section className="py-24 px-6 relative z-10" id="about">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[#00c3ff] font-bold tracking-[0.2em] uppercase text-sm mb-4">Our Mission</p>
          <h2 className="text-4xl md:text-5xl font-black mb-8 leading-tight">
            Break the language barrier <span className="text-[#00c3ff]">for good</span>
          </h2>
          <p className="text-[#a0a0a0] text-lg md:text-xl leading-relaxed">
            MyLex helps turn any content on the internet into material to learn the language you want, putting all the vocabulary and grammar you learn into practice in a dynamic, immersive, consistent, and effective way powered by Artificial Intelligence.
          </p>
        </div>
      </section>

      {/* FEATURES CAROUSEL */}
      <section className="py-24 px-6 bg-[#0e0c1d]/30" id="features">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Everything you need, <span className="text-[#00c3ff]">in one place</span></h2>
            <p className="text-[#a0a0a0]">Powerful tools designed to accelerate your learning.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Controls / Info */}
            <div className="flex flex-col gap-6">
              {features.map((feature, index) => (
                <div
                  key={feature.id}
                  onClick={() => setActiveFeature(index)}
                  className={`p-6 rounded-2xl cursor-pointer transition-all border ${activeFeature === index ? 'bg-[#00c3ff]/10 border-[#00c3ff]/40 shadow-[0_0_30px_rgba(0,195,255,0.1)]' : 'bg-transparent border-transparent hover:bg-white/5'}`}
                >
                  <div className="flex items-center gap-4 mb-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${activeFeature === index ? 'bg-[#00c3ff] text-black' : 'bg-white/10 text-[#a0a0a0]'}`}>
                      {feature.icon}
                    </div>
                    <h3 className={`text-xl font-bold ${activeFeature === index ? 'text-white' : 'text-[#a0a0a0]'}`}>{feature.title}</h3>
                  </div>
                  <AnimatePresence>
                    {activeFeature === index && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-[#a0a0a0] leading-relaxed ml-14"
                      >
                        {feature.description}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            {/* Image Preview (Phone Mockup) */}
            <div
              className="relative h-[400px] lg:h-[500px] w-full bg-[#0a0820] border border-white/10 rounded-[30px] flex items-center justify-center overflow-visible shadow-2xl"
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,195,255,0.15)_0%,transparent_70%)] pointer-events-none rounded-[30px]"></div>

              {/* Phone Frame */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative z-10 w-[220px] h-[390px] lg:w-[250px] lg:h-[445px] drop-shadow-[20px_20px_30px_rgba(0,0,0,0.6)]"
              >
                <img
                  src={phoneTemplate}
                  alt="Mobile Frame Template"
                  className="absolute z-20 pointer-events-none max-w-none"
                  style={{ width: "270%", height: "116%", top: "-8%", left: "-85%" }}
                />

                <div className="absolute inset-0 z-10 overflow-hidden rounded-[1.5rem] lg:rounded-[2rem]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeFeature}
                      initial={{ opacity: 0, filter: "blur(4px)" }}
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, filter: "blur(4px)" }}
                      transition={{ duration: 0.4 }}
                      src={features[activeFeature].img}
                      alt={features[activeFeature].title}
                      className="w-full h-full object-cover object-top"
                    />
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* EXTENSION INSTALLATION */}
      <section className="py-24 px-6 relative" id="extension">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[#00c3ff] font-bold tracking-[0.2em] uppercase text-sm mb-4">Take It Everywhere</p>
            <h2 className="text-4xl font-black mb-4">Browser <span className="text-[#00c3ff]">Extension</span></h2>
            <p className="text-[#a0a0a0] max-w-2xl mx-auto">Translate, analyze grammar, and save words directly from any webpage while reading news, watching videos or shows, or listening to music.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
            <div className="bg-[#0e0c1d] border border-white/10 rounded-[25px] p-6 hover:border-[#00c3ff]/30 transition-all hover:-translate-y-2 group">
              <div className="w-12 h-12 bg-[#00c3ff]/10 text-[#00c3ff] rounded-xl flex items-center justify-center font-black text-xl mb-6 group-hover:scale-110 transition-transform">1</div>
              <h3 className="text-xl font-bold mb-3 text-white">Install the Extension</h3>
              <p className="text-[#a0a0a0] text-sm mb-6">Download and install our extension directly in your Chrome browser. Pin the icon for easy access.</p>
              <div className="w-full h-45 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center overflow-hidden relative">
                <img src={extDownloadImg} alt="Install Extension" className="w-full h-full " />
              </div>
            </div>

            <div className="bg-[#0e0c1d] border border-white/10 rounded-[25px] p-6 hover:border-[#00c3ff]/30 transition-all hover:-translate-y-2 group">
              <div className="w-12 h-12 bg-[#00c3ff]/10 text-[#00c3ff] rounded-xl flex items-center justify-center font-black text-xl mb-6 group-hover:scale-110 transition-transform">2</div>
              <h3 className="text-xl font-bold mb-3 text-white">Learn and Save</h3>
              <p className="text-[#a0a0a0] text-sm mb-6">Use the floating menu to view definitions, hear pronunciation, and save words to your personal list.</p>
              <div className="w-full h-65 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center overflow-hidden relative">
                <img src={extLearnImg} alt="Learn and Save" className="w-full h-full object-cover object-top" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PREMIUM PLANS */}
      <section className="py-24 px-6 bg-[#0e0c1d]/30" id="premium">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Choose Your <span className="text-[#00c3ff]">Growth Plan</span></h2>
            <p className="text-[#a0a0a0]">Boost your learning with the plan benefits that fit you best.</p>

            <div className="flex justify-center mt-8">
              <div className="relative flex bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-1.5">
                <button
                  className={`relative w-32 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${billingCycle === 'monthly' ? 'text-white shadow-md' : 'text-[#a0a0a0] hover:text-white'}`}
                  onClick={() => setBillingCycle('monthly')}
                >
                  {billingCycle === 'monthly' && (
                    <span className="absolute inset-0 bg-[#00c3ff]/80 backdrop-blur-sm rounded-xl -z-10"></span>
                  )}
                  Monthly
                </button>
                <button
                  className={`relative w-32 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${billingCycle === 'yearly' ? 'text-white shadow-md' : 'text-[#a0a0a0] hover:text-white'}`}
                  onClick={() => setBillingCycle('yearly')}
                >
                  {billingCycle === 'yearly' && (
                    <span className="absolute inset-0 bg-[#00c3ff]/80 backdrop-blur-sm rounded-xl -z-10"></span>
                  )}
                  Yearly <span className="text-xs text-green-400 ml-1">-20%</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
            {/* FREE */}
            <div className="bg-[#0a0820] border border-white/10 rounded-3xl p-8 text-center h-full flex flex-col hover:bg-white/5 transition-all duration-300">
              <h3 className="text-2xl font-black text-white mb-2">Free</h3>
              <p className="text-gray-400 text-sm mt-2 mb-6 min-h-[40px] italic">Ideal for trying out the core features of the app.</p>
              <div className="mb-6 flex justify-center items-baseline text-white">
                <span className="text-4xl font-extrabold tracking-tight">$0</span>
                <span className="text-gray-400 ml-2 text-sm">/{billingCycle === 'yearly' ? 'year' : 'month'}</span>
              </div>
              <ul className="text-[#a0a0a0] space-y-4 mb-8 flex-1 text-sm text-left">
                <li className="flex items-start gap-3"><FaCheck className="text-gray-400 mt-1 flex-shrink-0" /> <span>Up to 15 lists (30 words each)</span></li>
                <li className="flex items-start gap-3"><FaCheck className="text-gray-400 mt-1 flex-shrink-0" /> <span>20 AI Dictionary queries/day</span></li>
                <li className="flex items-start gap-3"><FaCheck className="text-gray-400 mt-1 flex-shrink-0" /> <span>10 AI Grammar Analysis/day</span></li>
                <li className="flex items-start gap-3"><FaCheck className="text-gray-400 mt-1 flex-shrink-0" /> <span>5 AI Writing Corrections/day</span></li>
                <li className="flex items-start gap-3"><FaCheck className="text-gray-400 mt-1 flex-shrink-0" /> <span>30 AI Pronunciation helps/day</span></li>
                <li className="flex items-start gap-3"><FaCheck className="text-gray-400 mt-1 flex-shrink-0" /> <span>5 AI Neural Voice plays/day</span></li>
                <li className="flex items-start gap-3"><FaCheck className="text-gray-400 mt-1 flex-shrink-0" /> <span>10 AI Grammar Exercises/day</span></li>
              </ul>
              <button onClick={() => navigate('/app/login')} className="w-full py-3 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 font-bold transition-all">Start Free</button>
            </div>

            {/* PRO */}
            <div className="bg-[#0e0c1d] border border-blue-500/50 rounded-3xl p-8 text-center h-[105%] flex flex-col relative shadow-[0_0_40px_rgba(59,130,246,0.2)] md:-mt-4">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg">Most Popular</div>
              <h3 className="text-2xl font-black text-blue-400 mb-2 mt-4">Pro</h3>
              <p className="text-gray-400 text-sm mt-2 mb-6 min-h-[40px] italic">For learners who want to keep studying without daily limits.</p>
              <div className="mb-6 flex justify-center items-baseline text-white">
                <span className="text-4xl font-extrabold tracking-tight">${billingCycle === 'yearly' ? '49.99' : '5.99'}</span>
                <span className="text-gray-400 ml-2 text-sm">/{billingCycle === 'yearly' ? 'year' : 'month'}</span>
              </div>
              {billingCycle === 'yearly' && (
                <p className="text-sm text-green-400 mb-6 font-medium">Billed $49.99 annually</p>
              )}
              <ul className="text-[#a0a0a0] space-y-4 mb-8 flex-1 text-sm text-left">
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-blue-400 mt-1 flex-shrink-0" /> <span>Up to 50 lists (100 words each)</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-blue-400 mt-1 flex-shrink-0" /> <span>100 AI Dictionary queries/day</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-blue-400 mt-1 flex-shrink-0" /> <span>50 AI Grammar Analysis/day</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-blue-400 mt-1 flex-shrink-0" /> <span>25 AI Writing Corrections/day</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-blue-400 mt-1 flex-shrink-0" /> <span>150 AI Pronunciation helps/day</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-blue-400 mt-1 flex-shrink-0" /> <span>80 AI Neural Voice plays/day</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-blue-400 mt-1 flex-shrink-0" /> <span>50 AI Grammar Exercises/day</span></li>
              </ul>
              <button
                onClick={() => handleSubscribe('pro')}
                disabled={loadingPlan === 'pro'}
                className="w-full py-3 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold transition-all shadow-lg shadow-blue-500/30 hover:scale-105"
              >
                {loadingPlan === 'pro' ? <FaSpinner className="animate-spin" /> : 'Choose Pro'}
              </button>
            </div>

            {/* PREMIUM */}
            <div className="bg-[#0a0820] border border-white/10 rounded-3xl p-8 text-center h-full flex flex-col hover:bg-white/5 transition-all duration-300">
              <h3 className="text-2xl font-black text-white mb-2">Premium</h3>
              <p className="text-gray-400 text-sm mt-2 mb-6 min-h-[40px] italic">Study, write, and practice as much as you want. No limits.</p>
              <div className="mb-6 flex justify-center items-baseline text-white">
                <span className="text-4xl font-extrabold tracking-tight">${billingCycle === 'yearly' ? '99.99' : '12.99'}</span>
                <span className="text-gray-400 ml-2 text-sm">/{billingCycle === 'yearly' ? 'year' : 'month'}</span>
              </div>
              {billingCycle === 'yearly' && (
                <p className="text-sm text-green-400 mb-6 font-medium">Billed $99.99 annually</p>
              )}
              <ul className="text-[#a0a0a0] space-y-4 mb-8 flex-1 text-sm text-left">
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-[#00c3ff] mt-1 flex-shrink-0" /> <span>Unlimited lists (500 words each)</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-[#00c3ff] mt-1 flex-shrink-0" /> <span>Unlimited AI Dictionary*</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-[#00c3ff] mt-1 flex-shrink-0" /> <span>Unlimited AI Grammar Analysis*</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-[#00c3ff] mt-1 flex-shrink-0" /> <span>Unlimited AI Writing Corrections*</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-[#00c3ff] mt-1 flex-shrink-0" /> <span>Unlimited AI Pronunciation Help*</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-[#00c3ff] mt-1 flex-shrink-0" /> <span>Unlimited AI Neural Voices*</span></li>
                <li className="flex items-start gap-3 text-white"><FaCheck className="text-[#00c3ff] mt-1 flex-shrink-0" /> <span>Unlimited AI Grammar Exercises*</span></li>
              </ul>
              <button
                onClick={() => handleSubscribe('premium')}
                disabled={loadingPlan === 'premium'}
                className="w-full py-3 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-[#00c3ff] to-blue-600 hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] shadow-lg shadow-blue-500/30 text-white font-bold transition-all hover:scale-105"
              >
                {loadingPlan === 'premium' ? <FaSpinner className="animate-spin" /> : 'Choose Premium'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT US & CONTACT */}
      <section className="py-24 px-6 relative" id="contact">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-16 items-center">

          <div className="lg:w-1/2 text-left">
            <h2 className="text-4xl font-black mb-6">Creator of <span className="text-[#00c3ff]">MyLex</span></h2>
            <p className="text-[#a0a0a0] text-lg mb-8 leading-relaxed">
              Hi, I'm <strong>Fabian Luna</strong>. I built MyLex with the vision of improving how we learn languages by applying AI in a practical, everyday way. If you have questions, suggestions, or just want to connect, I'd love to hear from you!
            </p>

            <div className="flex flex-col gap-4">
              <a href="mailto:fabianalessandroluna@gmail.com" className="flex items-center gap-4 text-white hover:text-[#00c3ff] transition-colors p-4 bg-white/5 border border-white/10 rounded-2xl w-max">
                <FaEnvelope className="text-xl" />
                <span className="font-bold">fabianalessandroluna@gmail.com</span>
              </a>
              <a href="https://www.linkedin.com/in/fabian-luna-vicente-89ab66358/" target="_blank" rel="noreferrer" className="flex items-center gap-4 text-white hover:text-[#00c3ff] transition-colors p-4 bg-white/5 border border-white/10 rounded-2xl w-max">
                <FaLinkedin className="text-xl" />
                <span className="font-bold">LinkedIn Profile</span>
              </a>
              <a href="https://github.com/Fabian-Luna-Vicente" target="_blank" rel="noreferrer" className="flex items-center gap-4 text-white hover:text-[#00c3ff] transition-colors p-4 bg-white/5 border border-white/10 rounded-2xl w-max">
                <FaGithub className="text-xl" />
                <span className="font-bold">GitHub Portfolio</span>
              </a>
            </div>
          </div>

          <div className="lg:w-1/2 w-full">
            <div className="bg-[#0e0c1d] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#00c3ff]/20 blur-[50px] rounded-full pointer-events-none"></div>
              <h3 className="text-2xl font-black text-white mb-6">Get in Touch</h3>

              <form ref={form} onSubmit={sendEmail} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-1 block">Name</label>
                  <input type="text" name="user_name" required className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:border-[#00c3ff]/50 focus:outline-none transition-colors" placeholder="Your name..." />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-1 block">Email Address</label>
                  <input type="email" name="user_email" required className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:border-[#00c3ff]/50 focus:outline-none transition-colors" placeholder="you@email.com" />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#a0a0a0] uppercase tracking-widest mb-1 block">Message</label>
                  <textarea name="message" required rows="4" className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:border-[#00c3ff]/50 focus:outline-none transition-colors resize-none" placeholder="How can I help you?"></textarea>
                </div>
                <button type="submit" className="mt-2 w-full bg-[#00c3ff] text-black font-black py-3 rounded-xl hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,195,255,0.4)] transition-all flex items-center justify-center gap-2">
                  Send Message <FaRocket />
                </button>
                {emailStatus && (
                  <p className={`text-center text-sm font-bold mt-2 ${emailStatus.includes('successfully') ? 'text-green-400' : emailStatus.includes('Error') ? 'text-red-400' : 'text-[#00c3ff]'}`}>
                    {emailStatus}
                  </p>
                )}
              </form>
            </div>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 px-6 border-t border-white/5 text-center">
        <div className="flex items-center justify-center gap-2 mb-4 opacity-50">
          <img src="https://i.postimg.cc/wBzYJYKH/logo.png" alt="MyLex Logo" className="w-6 h-6 object-contain grayscale" />
          <span className="text-lg font-black tracking-tighter text-white">MYLEX</span>
        </div>
        <p className="text-sm text-[#a0a0a0] mb-2">&copy; 2026 Fabian Luna. All rights reserved.</p>
        <p className="text-[11px] text-slate-500 mb-3 max-w-2xl mx-auto">
          MyLex is an independent educational platform and is not affiliated with or endorsed by Cambridge University Press &amp; Assessment or IELTS.
        </p>
        <div className="flex flex-wrap justify-center gap-5 text-sm text-[#00c3ff]">
          <button onClick={() => navigate('/privacy')} className="hover:underline cursor-pointer">Privacy Policy</button>
          <button onClick={() => navigate('/terms')} className="hover:underline cursor-pointer">Terms of Service</button>
          <button onClick={() => navigate('/cookies')} className="hover:underline cursor-pointer">Cookies Policy</button>
        </div>
      </footer>
    </div>
  );
}
