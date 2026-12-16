import React from 'react';
import { motion } from 'framer-motion';
import { FaVolumeUp, FaStop, FaCheckCircle, FaTimes } from 'react-icons/fa';
import { useListeningExam } from '../ListeningExamContext';
import { resultCardClass, choiceButtonClass } from '../listeningItems';

export default function ListeningPart1() {
  const exam = useListeningExam();
  const { partNumber, exercise, currentItemIndex } = exam;
  if (partNumber !== 1 || !exercise.extracts) return null;

  const ext = exercise.extracts[Math.min(currentItemIndex, exercise.extracts.length - 1)];
  if (!ext) return null;

  return (
    <div className="space-y-6">
      <ExtractCard ext={ext} />
    </div>
  );
}

function ExtractCard({ ext }) {
  const {
    playCounts,
    currentlyPlayingKey,
    isPaused,
    result,
    userAnswers,
    playAudio,
    stopAudio,
    handleAnswerChange
  } = useListeningExam();

  const extKey = `ext_${ext.number}`;
  const count = playCounts[extKey] || 0;
  const resItem = result?.results.find((r) => r.item_id === String(ext.number));
  const isCurrent = currentlyPlayingKey === extKey;

  return (
    <motion.div
      key={ext.number}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 rounded-2xl border space-y-4 transition-all ${resultCardClass(resItem)}`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <span className="font-extrabold text-sm text-[#00c3ff] uppercase tracking-wider">
          Extract {ext.number}
        </span>

        <div className="flex items-center gap-2">
          <button
            disabled={count >= 2 && !isCurrent}
            onClick={() => playAudio(extKey, ext.audio_text, ext.audio_url, ext.voice_gender)}
            className="px-4 py-2 rounded-xl bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] border border-[#00c3ff]/40 text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <FaVolumeUp />
            <span>
              {isCurrent
                ? isPaused
                  ? 'Resume'
                  : 'Pause'
                : count >= 2
                ? 'Listened (2/2)'
                : `Listen (${count + 1}/2)`}
            </span>
          </button>
          {isCurrent && (
            <button
              onClick={stopAudio}
              className="p-2 rounded-xl bg-rose-600 text-white text-xs"
            >
              <FaStop />
            </button>
          )}
        </div>
      </div>

      <div className="text-base text-white font-medium">{ext.question}</div>

      <div className="grid grid-cols-1 gap-2 pt-1">
        {ext.options?.map((opt, oIdx) => {
          const letter = opt.charAt(0);
          const isSelected = userAnswers[String(ext.number)] === letter;
          return (
            <button
              key={oIdx}
              disabled={!!result}
              onClick={() => handleAnswerChange(String(ext.number), letter)}
              className={`p-3 rounded-xl border text-left text-sm transition-all flex items-center justify-between ${choiceButtonClass(letter, isSelected, resItem)}`}
            >
              <span>{opt}</span>
              {isSelected && <span className="w-2 h-2 rounded-full bg-[#00c3ff]" />}
            </button>
          );
        })}
      </div>

      {resItem && (
        <div className="pt-2 border-t border-slate-800 text-xs">
          {resItem.is_correct ? (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <FaCheckCircle /> Correct
            </span>
          ) : (
            <span className="text-rose-400 font-bold flex items-center gap-1">
              <FaTimes /> Correct answer: {resItem.correct_answer}
            </span>
          )}
          {resItem.explanation && (
            <p className="text-slate-400 mt-1 italic">{resItem.explanation}</p>
          )}
        </div>
      )}
    </motion.div>
  );
}
