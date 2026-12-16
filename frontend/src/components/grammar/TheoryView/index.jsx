import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  speakWithPreferredTts,
  stopSpeech
} from '../../../utils/ttsVoice';
import { buildTheoryDeck } from './buildSlides';
import PresentationTopBar, { SPEED_OPTIONS } from './PresentationTopBar';
import SlideIndexDrawer from './SlideIndexDrawer';
import SlideNavigationBar from './SlideNavigationBar';
import IntroSlide from './slides/IntroSlide';
import ConceptMapSlide from './slides/ConceptMapSlide';
import RuleSlide from './slides/RuleSlide';
import MistakeSlide from './slides/MistakeSlide';
import CompletionSlide from './slides/CompletionSlide';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function resolveAudioUrl(audioUrl) {
  if (!audioUrl) return null;
  return audioUrl.startsWith('http') ? audioUrl : `${API_URL}${audioUrl}`;
}

const SLIDE_VARIANTS = {
  enter: (dir) => ({
    x: dir > 0 ? 70 : -70,
    opacity: 0,
    scale: 0.99
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1]
    }
  },
  exit: (dir) => ({
    x: dir > 0 ? -70 : 70,
    opacity: 0,
    scale: 0.99,
    transition: {
      duration: 0.2,
      ease: [0.16, 1, 0.3, 1]
    }
  })
};

export default function TheoryView({ theory, onContinueToExercises }) {
  const containerRef = useRef(null);
  const audioRef = useRef(null);
  const preloadAudioRef = useRef(null);
  const sessionIdRef = useRef(0);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward
  const [voiceMode, setVoiceMode] = useState('presaved'); // 'presaved' | 'browser'
  const [playbackRate, setPlaybackRate] = useState(1);
  const [revealedStep, setRevealedStep] = useState(0);
  const [activeStep, setActiveStep] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showSlideIndex, setShowSlideIndex] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stopAllAudio = useCallback(() => {
    sessionIdRef.current += 1;
    if (audioRef.current) {
      try {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      audioRef.current = null;
    }
    stopSpeech();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveStep(null);
  }, []);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  // Reset slide index when theory topic changes
  useEffect(() => {
    stopAllAudio();
    setCurrentSlide(0);
    setDirection(1);
    setRevealedStep(0);
    setShowSlideIndex(false);
  }, [theory?.topic_slug, stopAllAudio]);

  // Toggle HTML5 / container Fullscreen
  const toggleFullscreen = useCallback(() => {
    if (!isFullscreen) {
      if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => {});
      }
      setIsFullscreen(true);
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  }, [isFullscreen]);

  // Sync fullscreen change event (e.g. user pressed Esc)
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const { slides, concepts, conceptSlideMap } = useMemo(
    () => buildTheoryDeck(theory),
    [theory]
  );
  const totalSlides = slides.length;
  const slide = slides[currentSlide] || slides[0];
  const slideSteps = slide?.steps || [];

  const playStep = useCallback(
    (stepIndex, { advance = true, mode = voiceMode, rate = playbackRate } = {}) => {
      if (!slideSteps || stepIndex < 0 || stepIndex >= slideSteps.length) {
        setIsPlaying(false);
        setIsPaused(false);
        setActiveStep(null);
        return;
      }

      stopAllAudio();
      const mySession = sessionIdRef.current;
      const step = slideSteps[stepIndex];

      setRevealedStep((prev) => Math.max(prev, stepIndex));
      setActiveStep(stepIndex);
      setIsPlaying(true);
      setIsPaused(false);

      // Preload next step audio for seamless transition
      const nextStep = slideSteps[stepIndex + 1];
      if (advance && mode === 'presaved' && nextStep?.audioUrl) {
        const nextUrl = resolveAudioUrl(nextStep.audioUrl);
        if (nextUrl) {
          preloadAudioRef.current = new Audio(nextUrl);
        }
      }

      const handleStepComplete = () => {
        if (sessionIdRef.current !== mySession) return;
        if (advance && stepIndex + 1 < slideSteps.length) {
          playStep(stepIndex + 1, { advance: true, mode, rate });
        } else {
          setIsPlaying(false);
          setIsPaused(false);
          setActiveStep(null);
        }
      };

      const playWithBrowserFallback = () => {
        if (sessionIdRef.current !== mySession) return;
        if (!step.text) {
          handleStepComplete();
          return;
        }
        speakWithPreferredTts(step.text, {
          lang: 'en-GB',
          modeOverride: 'browser',
          rate,
          onEnd: handleStepComplete,
          onError: () => {
            if (sessionIdRef.current !== mySession) return;
            setIsPlaying(false);
            setActiveStep(null);
          }
        });
      };

      const resolvedUrl = mode === 'presaved' ? resolveAudioUrl(step.audioUrl) : null;
      if (resolvedUrl) {
        const audio = new Audio(resolvedUrl);
        audio.playbackRate = rate;
        audioRef.current = audio;

        audio.onended = handleStepComplete;
        audio.onerror = () => {
          if (sessionIdRef.current !== mySession) return;
          playWithBrowserFallback();
        };

        audio.play().catch((err) => {
          if (sessionIdRef.current !== mySession) return;
          if (err?.name === 'NotAllowedError') {
            // Browser blocked autoplay before user gesture; keep step ready to resume
            setIsPlaying(false);
            setIsPaused(true);
          } else {
            playWithBrowserFallback();
          }
        });
      } else {
        playWithBrowserFallback();
      }
    },
    [slideSteps, voiceMode, playbackRate, stopAllAudio]
  );

  // Start synchronized narration whenever slide or theory changes
  useEffect(() => {
    if (!theory || !slideSteps.length) return;
    setRevealedStep(0);
    // Small delay allows slide transition animation to settle before voice starts
    const timer = setTimeout(() => {
      playStep(0, { advance: true });
    }, 260);
    return () => {
      clearTimeout(timer);
      stopAllAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlide, theory?.topic_slug]);

  const handleTogglePlayPause = useCallback(() => {
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
        setIsPaused(true);
      } else {
        stopAllAudio();
        setIsPaused(true);
      }
      return;
    }

    if (isPaused && audioRef.current && audioRef.current.paused) {
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    const startIndex =
      activeStep !== null
        ? activeStep
        : revealedStep < slideSteps.length - 1
          ? revealedStep
          : 0;
    if (startIndex === 0) {
      setRevealedStep(0);
    }
    playStep(startIndex, { advance: true });
  }, [isPlaying, isPaused, activeStep, revealedStep, slideSteps.length, playbackRate, playStep, stopAllAudio]);

  const handleReplaySlide = useCallback(() => {
    setRevealedStep(0);
    playStep(0, { advance: true });
  }, [playStep]);

  const handleRevealAll = useCallback(() => {
    setRevealedStep(Math.max(0, slideSteps.length - 1));
  }, [slideSteps.length]);

  const handleCyclePlaybackRate = useCallback(() => {
    const idx = SPEED_OPTIONS.indexOf(playbackRate);
    const nextRate = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  }, [playbackRate]);

  const handleSelectVoiceMode = useCallback(
    (mode) => {
      setVoiceMode(mode);
      const resumeIdx = activeStep !== null ? activeStep : 0;
      if (isPlaying || isPaused) {
        playStep(resumeIdx, { advance: true, mode });
      }
    },
    [activeStep, isPlaying, isPaused, playStep]
  );

  const handlePlaySingleStep = useCallback(
    (stepIndex) => {
      playStep(stepIndex, { advance: false });
    },
    [playStep]
  );

  const goToNext = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      setDirection(1);
      setCurrentSlide((prev) => prev + 1);
    } else if (onContinueToExercises) {
      onContinueToExercises();
    }
  }, [currentSlide, totalSlides, onContinueToExercises]);

  const goToPrev = useCallback(() => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide((prev) => prev - 1);
    }
  }, [currentSlide]);

  const jumpToSlide = (idx) => {
    setDirection(idx > currentSlide ? 1 : -1);
    setCurrentSlide(idx);
    setShowSlideIndex(false);
  };

  // Keyboard navigation: Left/Right Arrow keys and F for fullscreen
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        e.preventDefault();
        goToNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrev();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrev, toggleFullscreen]);

  if (!theory) {
    return (
      <div className="py-24 text-center text-slate-400 space-y-3">
        <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm">Loading presentation slides...</p>
      </div>
    );
  }

  const progressPercent = Math.round(((currentSlide + 1) / totalSlides) * 100);

  return (
    <div
      ref={containerRef}
      className={`w-full transition-all ${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#071320] p-4 md:p-10 flex flex-col justify-between overflow-y-auto'
          : 'max-w-5xl mx-auto space-y-4'
      }`}
    >
      <PresentationTopBar
        currentSlide={currentSlide}
        totalSlides={totalSlides}
        progressPercent={progressPercent}
        voiceMode={voiceMode}
        onSelectVoiceMode={handleSelectVoiceMode}
        isPlaying={isPlaying}
        isPaused={isPaused}
        onTogglePlayPause={handleTogglePlayPause}
        onReplaySlide={handleReplaySlide}
        onRevealAll={handleRevealAll}
        revealedStep={revealedStep}
        totalSteps={slideSteps.length}
        playbackRate={playbackRate}
        onCyclePlaybackRate={handleCyclePlaybackRate}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        onToggleSlideIndex={() => setShowSlideIndex((prev) => !prev)}
      />

      <SlideIndexDrawer
        isOpen={showSlideIndex}
        slides={slides}
        currentSlide={currentSlide}
        onJumpToSlide={jumpToSlide}
        onClose={() => setShowSlideIndex(false)}
      />

      {/* Main Slide Stage */}
      <div className="relative min-h-[540px] rounded-3xl bg-slate-900/90 border border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.7)] p-6 md:p-10 flex flex-col justify-center overflow-x-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={SLIDE_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            className="w-full flex flex-col space-y-6 relative z-10"
          >
            {slide.type === 'intro' && (
              <IntroSlide
                slide={slide}
                concepts={concepts}
                conceptSlideMap={conceptSlideMap}
                onJumpToSlide={jumpToSlide}
                revealedStep={revealedStep}
                activeStep={activeStep}
              />
            )}

            {slide.type === 'concept_map' && (
              <ConceptMapSlide
                slide={slide}
                onJumpToSlide={jumpToSlide}
                revealedStep={revealedStep}
                activeStep={activeStep}
              />
            )}

            {slide.type === 'rule' && (
              <RuleSlide
                slide={slide}
                onJumpToSlide={jumpToSlide}
                onPlayStep={handlePlaySingleStep}
                revealedStep={revealedStep}
                activeStep={activeStep}
              />
            )}

            {slide.type === 'mistake' && (
              <MistakeSlide
                slide={slide}
                onPlayStep={handlePlaySingleStep}
                revealedStep={revealedStep}
                activeStep={activeStep}
              />
            )}

            {slide.type === 'completion' && (
              <CompletionSlide
                slide={slide}
                onRestart={() => jumpToSlide(0)}
                onContinueToExercises={onContinueToExercises}
                revealedStep={revealedStep}
                activeStep={activeStep}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <SlideNavigationBar
          slides={slides}
          currentSlide={currentSlide}
          totalSlides={totalSlides}
          onPrev={goToPrev}
          onNext={goToNext}
          onJumpToSlide={jumpToSlide}
        />
      </div>
    </div>
  );
}
