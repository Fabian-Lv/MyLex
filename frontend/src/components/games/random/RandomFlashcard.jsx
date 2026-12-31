import { FaGrinSquint, FaLaugh, FaMeh, FaDizzy, FaVolumeUp } from 'react-icons/fa';
import { MdOutlineFlipCameraAndroid } from 'react-icons/md';

const DIFF_LABELS = [
  { key: 'easy', Icon: FaGrinSquint, color: 'bg-blue-300 text-black', label: 'Easy' },
  { key: 'normal', Icon: FaLaugh, color: 'bg-blue-500 text-white', label: 'Normal' },
  { key: 'hard', Icon: FaMeh, color: 'bg-white text-black', label: 'Hard' },
  { key: 'ultrahard', Icon: FaDizzy, color: 'bg-transparent border-2 border-white text-white', label: 'Ultra' }
];

export default function RandomFlashcard({
  word,
  face,
  onFlip,
  onPlaySound,
  onRate,
  difficulty,
  index,
  lap
}) {
  const totalByDiff = (key) => difficulty[key]?.length || 0;

  return (
    <div className="relative w-full max-w-lg h-[420px]" style={{ perspective: '1200px' }}>
      <div
        className="w-full h-full relative transition-transform duration-700"
        style={{
          transformStyle: 'preserve-3d',
          transform: face === 2 ? 'rotateY(180deg)' : 'rotateY(0deg)'
        }}
      >
        <div
          className="absolute inset-0 bg-[#0e0c1d]/80 backdrop-blur-[10px] border border-[#00c3ff]/20 rounded-[20px] p-8 flex flex-col items-center shadow-[0_10px_30px_rgba(0,0,0,0.5)] overflow-y-auto"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="flex flex-wrap gap-1 mb-4 justify-center">
            {word.word_types?.map((t, i) => (
              <span key={i} className="text-[9px] uppercase font-bold px-2 py-1 bg-[#00c3ff]/10 text-[#00c3ff] border border-[#00c3ff]/30 rounded-md">
                {t}
              </span>
            ))}
          </div>
          <h2 className="text-5xl font-extrabold text-white drop-shadow-[0_0_15px_rgba(0,195,255,0.4)] mb-4 text-center">
            {word.name}
          </h2>
          {word.past && (
            <p className="text-sm text-[#a0a0a0] italic mb-1">
              <span className="text-[#00c3ff] font-bold">Past:</span> {word.past}
            </p>
          )}
          {word.examples?.length > 0 && (
            <ul className="mt-4 text-[#a0a0a0] text-sm italic text-left w-full space-y-1">
              {word.examples.slice(0, 3).map((ex, i) => (
                <li key={i} className="before:content-['•'] before:mr-2 before:text-[#00c3ff]">{ex}</li>
              ))}
            </ul>
          )}
          <button
            onClick={() => onPlaySound(word.name)}
            className="mt-4 text-[#a0a0a0] hover:text-[#00c3ff] transition-colors"
            title="Listen"
          >
            <FaVolumeUp size={22} />
          </button>
          <button
            onClick={onFlip}
            className="mt-auto flex items-center gap-2 text-sm text-[#00c3ff]/70 hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest"
          >
            <MdOutlineFlipCameraAndroid size={20} /> Reveal Meaning
          </button>
        </div>

        <div
          className="absolute inset-0 bg-[#0e0c1d]/90 backdrop-blur-[10px] border border-[#00c3ff]/40 rounded-[20px] p-8 flex flex-col items-center shadow-[0_10px_30px_rgba(0,0,0,0.5)] overflow-y-auto"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <h2 className="text-3xl font-extrabold text-[#00c3ff] mb-3 text-center">{word.name}</h2>
          <p className="text-[#a0a0a0] text-center leading-relaxed mb-4">{word.meaning}</p>
          {word.synonyms && (
            <p className="text-sm text-[#a0a0a0] mb-1">
              <span className="text-[#00c3ff] font-bold">Syn:</span> {word.synonyms}
            </p>
          )}
          {word.antonyms && (
            <p className="text-sm text-[#a0a0a0] mb-4">
              <span className="text-[#00c3ff] font-bold">Ant:</span> {word.antonyms}
            </p>
          )}

          <div className="mt-auto grid grid-cols-4 gap-2 w-full">
            {DIFF_LABELS.map(({ key, Icon, color, label }) => (
              <button
                key={key}
                onClick={() => onRate(key, word, index, lap)}
                className={`${color} flex flex-col items-center py-2 px-1 rounded-xl font-bold text-xs transition-all hover:scale-105 shadow-lg`}
              >
                <span className="text-xl mb-1"><Icon /></span>
                <span>{label}</span>
                <span className="text-[9px] opacity-70 mt-0.5">({totalByDiff(key)})</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
