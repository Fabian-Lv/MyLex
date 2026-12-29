import { FaExclamationTriangle } from 'react-icons/fa';

export default function WritingHeaderControls({
  viewMode,
  onSelectWriteMode,
  onSelectErrorsMode,
  part,
  onSelectPart,
  formatType,
  onChangeFormat
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-700">
        <button
          onClick={onSelectWriteMode}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            viewMode === 'write' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-white'
          }`}
        >
          Write
        </button>
        <button
          onClick={onSelectErrorsMode}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
            viewMode === 'errors' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-[#00c3ff]'
          }`}
        >
          <FaExclamationTriangle className="text-[10px]" /> My Errors
        </button>
      </div>

      <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-700">
        <button
          onClick={() => onSelectPart(1)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            part === 1 ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-white'
          }`}
        >
          Part 1 (Essay)
        </button>
        <button
          onClick={() => onSelectPart(2)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            part === 2 ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-white'
          }`}
        >
          Part 2 (Choice)
        </button>
      </div>

      {part === 2 && (
        <select
          value={formatType}
          onChange={(e) => onChangeFormat(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-[#00c3ff]"
        >
          <option value="article">Article</option>
          <option value="email">Email / Letter</option>
          <option value="review">Review</option>
          <option value="report">Report</option>
        </select>
      )}
    </div>
  );
}
