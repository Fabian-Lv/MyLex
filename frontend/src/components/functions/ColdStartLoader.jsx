import React, { useState, useEffect } from 'react';
import thinkingSvg from '../../assets/icons/thinking.svg';
import { detectLoaderMode } from '../../services/api';

const serverMessages = [
  "Waking up the server...",
  "Preparing data...",
  "Loading your information...",
  "This usually takes a few seconds if the server was inactive...",
  "We are almost ready...",
  "Just a little bit more...",
];

const generatingMessages = [
  "Generating with AI...",
  "Crafting personalized exercises and content...",
  "This might take a few seconds...",
  "Almost there...",
  "Preparing the best results...",
];

const correctingMessages = [
  "Correcting your work...",
  "Analyzing grammar, vocabulary, and structure...",
  "Preparing detailed feedback...",
  "Almost done...",
];

export default function ColdStartLoader() {
  const [isVisible, setIsVisible] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const [loaderMode, setLoaderMode] = useState('server'); // 'server' | 'generating' | 'correcting'

  useEffect(() => {
    const handleSlowRequest = (e) => {
      const detail = e.detail;
      const nextMode =
        detail && typeof detail === 'object' && detail.mode
          ? detail.mode
          : detectLoaderMode(detail);
      setIsVisible(true);
      setMessageIndex(0);
      setLoaderMode(nextMode);
    };

    const handleRequestFinished = () => {
      setIsVisible(false);
    };

    window.addEventListener('api:slow_request', handleSlowRequest);
    window.addEventListener('api:request_finished', handleRequestFinished);

    return () => {
      window.removeEventListener('api:slow_request', handleSlowRequest);
      window.removeEventListener('api:request_finished', handleRequestFinished);
    };
  }, []);

  const currentMessages =
    loaderMode === 'correcting'
      ? correctingMessages
      : loaderMode === 'generating'
      ? generatingMessages
      : serverMessages;

  useEffect(() => {
    let interval;
    if (isVisible) {
      interval = setInterval(() => {
        setMessageIndex((prev) => (prev + 1) % currentMessages.length);
      }, 4500);
    }
    return () => clearInterval(interval);
  }, [isVisible, currentMessages.length]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#071320]/90 backdrop-blur-md text-white transition-opacity duration-300">
      <div className="bg-[#0e0c1d]/80 p-8 rounded-3xl shadow-[0_0_40px_rgba(0,195,255,0.15)] border border-[#00c3ff]/20 flex flex-col items-center max-w-lg mx-4 text-center">
        <div className="mb-6">
          <img
            src={thinkingSvg}
            alt="Thinking..."
            className="w-36 h-36 rounded-3xl border-2 border-[#00c3ff]/40 shadow-[0_0_30px_rgba(0,195,255,0.25)] object-cover"
          />
        </div>

        <h2 className="text-2xl font-black text-[#00c3ff] animate-pulse mb-6 min-h-[4rem] flex items-center justify-center tracking-wide">
          {currentMessages[messageIndex]}
        </h2>

        <p className="text-white text-sm leading-relaxed font-medium">
          {loaderMode === 'correcting'
            ? 'AI is carefully reviewing your answers and preparing specific corrections.'
            : loaderMode === 'generating'
            ? 'AI models can take a few seconds to generate customized content.'
            : 'The backend server may take up to a minute to start if it has not been active recently.'}
          <br />
          <span className="text-white font-black mt-3 inline-block tracking-wide">Thank you for your patience!</span>
        </p>
      </div>
    </div>
  );
}
