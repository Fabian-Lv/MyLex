import { motion } from 'framer-motion';
import { FaVolumeUp, FaStop, FaCheckCircle } from 'react-icons/fa';
import { useListeningExam } from './ListeningExamContext';

function ClickableTranscript({ text, markedDifficultWords, onToggleWord }) {
  return (
    <div className="text-sm text-slate-300 leading-loose select-none">
      {text.split(/\s+/).filter(Boolean).map((word, wIdx) => {
        const cleanWord = word.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
        const isMarked = markedDifficultWords.includes(cleanWord);
        return (
          <span
            key={wIdx}
            onClick={() => onToggleWord(cleanWord)}
            className={`cursor-pointer px-1 py-0.5 rounded transition-colors inline-block mr-1 ${
              isMarked
                ? 'bg-[#00c3ff] text-slate-950 font-black shadow-sm'
                : 'hover:bg-[#00c3ff]/20 hover:text-white'
            }`}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}

export default function ListeningResultsPanel() {
  const {
    navigate,
    partNumber,
    mode,
    exercise,
    result,
    currentlyPlayingKey,
    isPaused,
    markedDifficultWords,
    savingWords,
    wordsSavedSuccess,
    playAudio,
    stopAudio,
    toggleDifficultWord,
    handleSaveDifficultWords,
    loadExercise
  } = useListeningExam();

  if (!result) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 md:p-8 rounded-3xl bg-slate-900 border border-[#00c3ff]/40 shadow-2xl space-y-6"
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-2xl font-extrabold text-white">Listening Assessment Completed</h3>
          <p className="text-xs text-slate-400 mt-1">
            Mistakes logged into your error profile for personalized auditory reviews.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs uppercase font-extrabold text-slate-400">Score</span>
          <div className="text-3xl font-black text-[#00c3ff]">
            {result.score} / {result.total} ({result.percentage}%)
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff]">
            Click words you couldn&apos;t clearly hear:
          </h4>
        </div>

        {partNumber === 1 && exercise?.extracts?.length > 0 ? (
          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {exercise.extracts.map((ext) => {
              const revKey = `review_ext_${ext.number}`;
              const isPlayingThis = currentlyPlayingKey === revKey;
              return (
                <div
                  key={ext.number}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-2.5">
                    <span className="text-xs font-black uppercase tracking-wider text-[#00c3ff]">
                      Extract {ext.number}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          playAudio(revKey, ext.audio_text, ext.audio_url, ext.voice_gender, true)
                        }
                        className="px-3.5 py-1.5 rounded-xl bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] border border-[#00c3ff]/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <FaVolumeUp />
                        <span>{isPlayingThis ? (isPaused ? 'Resume' : 'Pause') : 'Listen'}</span>
                      </button>
                      {isPlayingThis && (
                        <button
                          type="button"
                          onClick={stopAudio}
                          className="p-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs cursor-pointer"
                        >
                          <FaStop />
                        </button>
                      )}
                    </div>
                  </div>

                  <ClickableTranscript
                    text={ext.audio_text || ''}
                    markedDifficultWords={markedDifficultWords}
                    onToggleWord={toggleDifficultWord}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 max-h-72 overflow-y-auto">
            <ClickableTranscript
              text={result.script || ''}
              markedDifficultWords={markedDifficultWords}
              onToggleWord={toggleDifficultWord}
            />
          </div>
        )}
      </div>

      {markedDifficultWords.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap gap-2">
            {markedDifficultWords.map((mw, mIdx) => (
              <span
                key={mIdx}
                className="px-3 py-1 rounded-full bg-[#00c3ff]/20 text-[#00c3ff] border border-[#00c3ff]/40 text-xs font-bold flex items-center gap-1.5"
              >
                <span>{mw}</span>
                <button onClick={() => toggleDifficultWord(mw)} className="hover:text-white text-xs">
                  ×
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              disabled={savingWords}
              onClick={handleSaveDifficultWords}
              className="px-6 py-2.5 rounded-xl bg-[#00c3ff] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2"
            >
              {savingWords ? 'Saving...' : 'Save Marked Words to Error Profile'}
            </button>

            {wordsSavedSuccess && (
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                <FaCheckCircle /> Saved for future adaptive listening exercises!
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex justify-between pt-4 border-t border-slate-800">
        <button
          onClick={() => loadExercise(mode)}
          className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all"
        >
          Try Another Listening Exercise
        </button>

        <button
          onClick={() => navigate('/app/exam')}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg transition-all"
        >
          Return to Exam Menu
        </button>
      </div>
    </motion.div>
  );
}
