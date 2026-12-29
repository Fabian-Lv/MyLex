const WORD_TYPE_PRESETS = ['Verb', 'Noun', 'Adjective', 'Adverb', 'Phrasal Verb', 'Expression'];

export default function WordTypeSelector({ value, onChange, onToggleType }) {
  const selectedTypes = value.split(',').map((t) => t.trim().toLowerCase());

  return (
    <div>
      <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-2">
        Word Types <span className="text-[#a0a0a0] lowercase font-normal">(comma separated)</span>
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. noun, verb"
        className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
      />
      <div className="flex flex-wrap gap-2 mt-3">
        {WORD_TYPE_PRESETS.map((type) => {
          const isSelected = selectedTypes.includes(type.toLowerCase());
          return (
            <button
              key={type}
              type="button"
              onClick={() => onToggleType(type)}
              className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border transition-all duration-300 ${
                isSelected
                  ? 'bg-[#00c3ff] border-[#00c3ff] text-[#071320] shadow-[0_0_10px_rgba(0,195,255,0.4)]'
                  : 'bg-transparent border-[#00c3ff]/30 text-[#a0a0a0] hover:border-[#00c3ff] hover:text-[#00c3ff]'
              }`}
            >
              {type}
            </button>
          );
        })}
      </div>
    </div>
  );
}
