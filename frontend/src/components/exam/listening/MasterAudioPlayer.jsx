import React from 'react';
import { motion } from 'framer-motion';
import { FaVolumeUp, FaPlay, FaPause, FaStop } from 'react-icons/fa';
import { useListeningExam } from './ListeningExamContext';

export default function MasterAudioPlayer() {
  const { partNumber, exercise, playCounts, currentlyPlayingKey, isPaused, playAudio, stopAudio } = useListeningExam();

  if (!((partNumber === 2 || partNumber === 4) && exercise.audio_text)) return null;

  const count = playCounts.master || 0;
  const isCurrent = currentlyPlayingKey === 'master';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-[#0e1f36] border border-[#00c3ff]/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-[#00c3ff]/20 text-[#00c3ff] flex items-center justify-center text-xl border border-[#00c3ff]/30">
          <FaVolumeUp />
        </div>
        <div>
          <h3 className="font-bold text-white text-base">Audio Recording</h3>
          <p className="text-xs text-slate-400">
            Played: <strong>{count} / 2 times</strong>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          disabled={count >= 2 && !isCurrent}
          onClick={() => playAudio('master', exercise.audio_text, exercise.audio_url, exercise.voice_gender)}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2"
        >
          {isCurrent ? (
            isPaused ? (
              <>
                <FaPlay /> Resume
              </>
            ) : (
              <>
                <FaPause /> Pause
              </>
            )
          ) : count >= 2 ? (
            'Max Listens Reached'
          ) : (
            <>
              <FaPlay /> Listen ({count + 1} of 2)
            </>
          )}
        </button>

        {isCurrent && (
          <button
            onClick={stopAudio}
            className="p-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-md"
          >
            <FaStop />
          </button>
        )}
      </div>
    </motion.div>
  );
}
