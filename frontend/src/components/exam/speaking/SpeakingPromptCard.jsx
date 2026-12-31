import { motion } from 'framer-motion';
import { FaCheckCircle } from 'react-icons/fa';

export default function SpeakingPromptCard({
  partNumber,
  prompt,
  images,
  options,
  coveredOptions
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase font-extrabold tracking-widest text-[#00c3ff]">
          {partNumber === 1 && 'Part 1: Interview (2 mins)'}
          {partNumber === 2 && 'Part 2: Long Turn & Photo Comparison (4 mins)'}
          {partNumber >= 3 && 'Parts 3 & 4: Collaborative Task & Discussion'}
        </span>
      </div>
      <h2 className="text-xl md:text-2xl font-extrabold text-white leading-snug">
        {prompt}
      </h2>

      {partNumber === 2 && images.image1 && images.image2 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          {[
            { src: images.image1, label: 'Photograph A', alt: 'Candidate Photo 1' },
            { src: images.image2, label: 'Photograph B', alt: 'Candidate Photo 2' }
          ].map((photo) => (
            <div key={photo.label} className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950/60 shadow-lg group">
              <img
                src={photo.src}
                alt={photo.alt}
                className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="p-3 text-center text-xs font-bold text-slate-300">
                {photo.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {partNumber >= 3 && options.length > 0 && (
        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#00c3ff]">
            Options to Discuss:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {options.map((opt, oIdx) => {
              const isCovered = coveredOptions.includes(opt);
              return (
                <div
                  key={oIdx}
                  className={`p-4 md:p-5 rounded-2xl border text-sm md:text-base font-bold shadow-md flex items-center justify-between gap-3 transition-all ${
                    isCovered
                      ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300'
                      : 'bg-slate-900/90 border-[#00c3ff]/25 text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`font-black ${isCovered ? 'text-emerald-400' : 'text-[#00c3ff]'}`}>
                      {oIdx + 1}.
                    </span>
                    <span>{opt}</span>
                  </div>
                  {isCovered && <FaCheckCircle className="text-emerald-400 shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
