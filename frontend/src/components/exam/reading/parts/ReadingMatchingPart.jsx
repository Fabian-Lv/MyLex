import { FaCheckCircle, FaTimes, FaLayerGroup } from 'react-icons/fa';

const SECTION_KEYS = ['A', 'B', 'C', 'D'];

export default function ReadingMatchingPart({
  textSections,
  statements,
  sectionRef,
  activeSectionTab,
  onChangeSectionTab,
  userAnswers,
  result,
  onAnswerChange
}) {
  if (!textSections || !statements) return null;

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-[#00c3ff] flex items-center gap-1.5">
            <FaLayerGroup />
            <span>Four Text Sections:</span>
          </span>

          <div className="flex items-center gap-2">
            {SECTION_KEYS.map((secKey) => (
              <button
                key={secKey}
                onClick={() => onChangeSectionTab(secKey)}
                className={`w-9 h-9 rounded-xl text-xs font-black transition-all border ${
                  activeSectionTab === secKey
                    ? 'bg-[#00c3ff] text-slate-950 border-[#00c3ff] shadow-md'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                {secKey}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={sectionRef}
          className="p-5 rounded-xl bg-slate-950 border border-slate-800 text-sm md:text-base text-slate-200 leading-relaxed whitespace-pre-line"
        >
          <span className="font-black text-[#00c3ff] block mb-2 text-xs uppercase tracking-widest">
            Section {activeSectionTab}
          </span>
          {textSections[activeSectionTab]}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          Statements 1 to 10 (Which section mentions the following?):
        </h3>

        <div className="space-y-3">
          {statements.map((st) => {
            const sId = String(st.number);
            const resItem = result?.results.find((r) => r.item_id === `Statement ${sId}`);

            return (
              <div
                key={st.number}
                className={`p-4 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-3 transition-all ${
                  resItem
                    ? resItem.is_correct
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-rose-950/20 border-rose-500/40'
                    : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3 flex-1">
                  <span className="font-extrabold text-xs text-[#00c3ff] px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                    {st.number}
                  </span>
                  <span className="text-sm text-slate-200 leading-snug">
                    {st.statement}
                  </span>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto">
                  {SECTION_KEYS.map((secLetter) => {
                    const isSelected = userAnswers[sId] === secLetter;
                    return (
                      <button
                        key={secLetter}
                        disabled={!!result}
                        onClick={() => onAnswerChange(sId, secLetter)}
                        className={`w-8 h-8 rounded-lg text-xs font-black transition-all border ${
                          isSelected
                            ? 'bg-[#00c3ff] text-slate-950 border-[#00c3ff] shadow-md'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                        }`}
                      >
                        {secLetter}
                      </button>
                    );
                  })}

                  {resItem && (
                    <span className="text-xs font-bold ml-2">
                      {resItem.is_correct ? (
                        <span className="text-emerald-400 inline-flex items-center">
                          <FaCheckCircle className="text-xs" />
                        </span>
                      ) : (
                        <span className="text-rose-400 font-bold inline-flex items-center gap-1">
                          <FaTimes className="text-xs" /> {resItem.correct_answer}
                        </span>
                      )}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
