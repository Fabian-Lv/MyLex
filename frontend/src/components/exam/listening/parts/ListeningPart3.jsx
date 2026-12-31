import { FaVolumeUp, FaCheckCircle, FaTimes } from 'react-icons/fa';
import { useListeningExam } from '../ListeningExamContext';
import { resultCardClass } from '../listeningItems';

export default function ListeningPart3() {
  const {
    partNumber,
    exercise,
    currentItemIndex,
    playCounts,
    currentlyPlayingKey,
    isPaused,
    userAnswers,
    result,
    playAudio,
    handleAnswerChange
  } = useListeningExam();

  if (partNumber !== 3 || !exercise.speakers || !exercise.statements) return null;

  const spk = exercise.speakers[Math.min(currentItemIndex, exercise.speakers.length - 1)];
  if (!spk) return null;

  const spkKey = `spk_${spk.speaker_id}`;
  const count = playCounts[spkKey] || 0;
  const resItem = result?.results.find((r) => r.item_id === `Speaker ${spk.speaker_id}`);
  const isCurrent = currentlyPlayingKey === spkKey;

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#00c3ff]">
          Options A to H (Three options are not used):
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-300">
          {exercise.statements.map((st) => (
            <div key={st.letter} className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60">
              <strong className="text-[#00c3ff] mr-2">{st.letter}:</strong>
              <span>{st.statement}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div
          key={spk.speaker_id}
          className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${resultCardClass(resItem)}`}
        >
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-sm text-white min-w-[5rem]">
              Speaker {spk.speaker_id}
            </span>

            <button
              disabled={count >= 2 && !isCurrent}
              onClick={() => playAudio(spkKey, spk.audio_text, spk.audio_url, spk.voice_gender)}
              className="px-3.5 py-1.5 rounded-xl bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 text-[#00c3ff] border border-[#00c3ff]/40 text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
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
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              disabled={!!result}
              value={userAnswers[String(spk.speaker_id)] || ''}
              onChange={(e) => handleAnswerChange(String(spk.speaker_id), e.target.value)}
              className="w-full sm:w-48 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-[#00c3ff]"
            >
              <option value="">Choose Statement...</option>
              {exercise.statements.map((st) => (
                <option key={st.letter} value={st.letter}>
                  {st.letter}: {st.statement.slice(0, 35)}...
                </option>
              ))}
            </select>

            {resItem && (
              <span className="text-xs font-bold whitespace-nowrap">
                {resItem.is_correct ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <FaCheckCircle /> Correct
                  </span>
                ) : (
                  <span className="text-rose-400 flex items-center gap-1">
                    <FaTimes /> Answer: {resItem.correct_answer}
                  </span>
                )}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
