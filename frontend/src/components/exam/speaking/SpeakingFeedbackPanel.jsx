import { motion } from 'framer-motion';
import { FaCheckCircle, FaVolumeUp, FaRedo } from 'react-icons/fa';

export default function SpeakingFeedbackPanel({
  analysis,
  isExerciseCompleted,
  sessionPronunciationTips,
  sessionGrammarErrors,
  onRestart,
  onPlayTTS
}) {
  if (!analysis) return null;

  const pronunciationTips = isExerciseCompleted ? sessionPronunciationTips : analysis.pronunciation_tips;
  const grammarErrors = isExerciseCompleted ? sessionGrammarErrors : analysis.grammar_feedback;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 md:p-8 rounded-3xl bg-slate-900/95 border border-[#00c3ff]/40 shadow-2xl space-y-6"
    >
      {isExerciseCompleted && (
        <div className="p-5 rounded-2xl bg-emerald-950/50 border border-emerald-500/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FaCheckCircle className="text-emerald-400 text-2xl shrink-0" />
            <div>
              <h4 className="text-base md:text-lg font-black text-emerald-300">
                Exercise Completed!
              </h4>
              <p className="text-xs md:text-sm text-slate-200">
                You have finished both phases. Below are all the pronunciation and grammar mistakes detected across the entire exercise.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRestart}
            className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer shrink-0 inline-flex items-center gap-2"
          >
            <FaRedo /> Practice Another Topic
          </button>
        </div>
      )}

      <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-2xl font-extrabold text-white">Examiner Feedback</h3>
          <p className="text-xs md:text-sm text-slate-300 mt-1">{analysis.vocabulary_and_fluency}</p>
        </div>
        <div className="text-right shrink-0 whitespace-nowrap">
          <span className="text-xs uppercase font-extrabold text-slate-400 block">Score</span>
          <div className="text-3xl font-black text-[#00c3ff] whitespace-nowrap">
            {analysis.score_estimate} / 5
          </div>
        </div>
      </div>

      {pronunciationTips?.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff] flex items-center gap-2">
            <FaVolumeUp />
            <span>
              {isExerciseCompleted
                ? 'All Pronunciation Mistakes in This Exercise'
                : 'Pronunciation Coaching (Spanish Phonetic Equivalent)'}
            </span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pronunciationTips.map((pt, pIdx) => (
              <div
                key={pIdx}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-bold text-white text-base">&quot;{pt.word}&quot;</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#00c3ff]/20 text-[#00c3ff] font-mono font-bold text-xs border border-[#00c3ff]/40 flex items-center gap-1">
                      <FaVolumeUp className="text-xs" /> {pt.spanish_phonetic}
                    </span>
                  </div>
                  {pt.user_spoken && (
                    <p className="text-xs text-rose-300 mt-1.5">
                      <span className="font-bold text-rose-400">You said:</span> &quot;{pt.user_spoken}&quot;
                    </p>
                  )}
                  <p className="text-xs text-slate-300 mt-1.5">{pt.feedback}</p>
                </div>

                <button
                  onClick={() => onPlayTTS(pt.word)}
                  className="mt-2 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <FaVolumeUp className="text-[#00c3ff]" /> Listen to Native British Audio
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {grammarErrors?.length > 0 && (
        <div className="space-y-3 pt-2">
          <h4 className="text-base md:text-lg font-extrabold uppercase tracking-wider text-rose-400">
            {isExerciseCompleted
              ? 'All Grammar & Structure Adjustments in This Exercise:'
              : 'Grammar & Structure Adjustments:'}
          </h4>
          <div className="space-y-3">
            {grammarErrors.map((gf, gIdx) => (
              <div key={gIdx} className="p-4 md:p-5 rounded-xl bg-slate-900 border border-slate-700 text-sm md:text-base space-y-2">
                <div className="text-white">
                  <span className="font-bold text-rose-400">Spoken:</span> &quot;{gf.original}&quot;
                </div>
                <div className="text-white">
                  <span className="font-bold text-emerald-400">Natural Alternative:</span> &quot;{gf.correction}&quot;
                </div>
                {gf.explanation && (
                  <p className="text-slate-200 text-xs md:text-sm pt-2 border-t border-slate-700">
                    {gf.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
