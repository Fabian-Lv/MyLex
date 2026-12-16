import React from 'react';
import {
  FaListUl,
  FaExpand,
  FaCompress,
  FaPlay,
  FaPause,
  FaRedo,
  FaEye
} from 'react-icons/fa';

const SPEED_OPTIONS = [0.85, 1, 1.25];

export default function PresentationTopBar({
  currentSlide,
  totalSlides,
  progressPercent,
  voiceMode,
  onSelectVoiceMode,
  isPlaying,
  isPaused,
  onTogglePlayPause,
  onReplaySlide,
  onRevealAll,
  revealedStep,
  totalSteps,
  playbackRate,
  onCyclePlaybackRate,
  isFullscreen,
  onToggleFullscreen,
  onToggleSlideIndex
}) {
  const allRevealed = totalSteps <= 1 || revealedStep >= totalSteps - 1;

  return (
    <>
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3 px-2">
        <div className="flex items-center gap-3 flex-wrap justify-center">
          <span className="px-3 py-1 rounded-lg bg-[#00c3ff]/15 border border-[#00c3ff]/30 text-[#00c3ff] text-xs font-black tracking-wider uppercase">
            Presentation Mode
          </span>
          <span className="text-xs font-bold text-slate-400">
            Slide {currentSlide + 1} of {totalSlides}
          </span>
          {totalSteps > 1 && (
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800/90 border border-slate-700 text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
              {isPlaying && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              )}
              <span>
                Step {Math.min(revealedStep + 1, totalSteps)} / {totalSteps}
              </span>
            </span>
          )}
        </div>

        {/* Action Controls: Playback, Voice Engine, Fullscreen & Deck Index */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {/* Play/Pause, Replay, Speed, Show All */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-800/80 border border-slate-700">
            <button
              type="button"
              onClick={onTogglePlayPause}
              title={isPlaying ? 'Pause narration' : isPaused ? 'Resume narration' : 'Play narration'}
              className="px-2.5 py-1 rounded-lg bg-[#00c3ff] text-slate-950 font-black text-[11px] hover:brightness-110 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {isPlaying ? <FaPause className="text-[10px]" /> : <FaPlay className="text-[10px]" />}
              <span>{isPlaying ? 'Pause' : isPaused ? 'Resume' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={onReplaySlide}
              title="Replay slide from start"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/70 transition-all cursor-pointer"
            >
              <FaRedo className="text-[11px]" />
            </button>

            <button
              type="button"
              onClick={onCyclePlaybackRate}
              title="Change narration speed"
              className="px-2 py-1 rounded-lg text-[11px] font-bold text-slate-300 hover:text-white hover:bg-slate-700/70 transition-all cursor-pointer"
            >
              {playbackRate}x
            </button>

            {!allRevealed && (
              <button
                type="button"
                onClick={onRevealAll}
                title="Show all elements on this slide"
                className="px-2 py-1 rounded-lg text-[11px] font-bold text-emerald-300 hover:text-emerald-200 hover:bg-emerald-500/15 transition-all flex items-center gap-1 cursor-pointer"
              >
                <FaEye className="text-[10px]" />
                <span>Show All</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-800/80 border border-slate-700">
            <button
              type="button"
              onClick={() => onSelectVoiceMode('presaved')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                voiceMode === 'presaved' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-300 hover:text-white'
              }`}
            >
              Studio Voice
            </button>
            <button
              type="button"
              onClick={() => onSelectVoiceMode('browser')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                voiceMode === 'browser' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-300 hover:text-white'
              }`}
            >
              Browser Voice
            </button>
          </div>

          <button
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {isFullscreen ? <FaCompress className="text-[#00c3ff]" /> : <FaExpand className="text-[#00c3ff]" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
          </button>

          <button
            onClick={onToggleSlideIndex}
            className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <FaListUl className="text-[#00c3ff]" />
            <span className="hidden sm:inline">Deck Index</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
        <div
          className="h-full bg-[#00c3ff] transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </>
  );
}

export { SPEED_OPTIONS };
