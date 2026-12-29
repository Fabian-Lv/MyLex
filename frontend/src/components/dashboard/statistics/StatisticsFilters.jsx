import { FaFilter, FaCalendarAlt, FaGamepad, FaListUl, FaTags } from 'react-icons/fa';

export default function StatisticsFilters({ lists, filters, onFilterChange, onApply }) {
  return (
    <section className="bg-[#0e0c1d]/40 border border-[#ffffff10] rounded-[25px] p-6 mb-10">
      <div className="flex items-center gap-3 mb-6 text-[#00c3ff]">
        <FaFilter /> <h2 className="font-bold uppercase tracking-[2px] text-sm">Filter Detailed Data</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold text-[#a0a0a0] ml-2 flex items-center gap-1">
            <FaGamepad size={10} /> Game
          </label>
          <select
            name="game"
            value={filters.game}
            onChange={onFilterChange}
            className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-xl px-4 py-2.5 text-sm focus:border-[#00c3ff] outline-none transition-all"
          >
            <option value="">All Games</option>
            <option value="random">Random Repetition</option>
            <option value="hangman">Hangman</option>
            <option value="visual_memory">Visual Memory</option>
            <option value="syn_ant">Synonyms &amp; Antonyms</option>
            <option value="listening">Listening Practice</option>
            <option value="writing">Writing Skills</option>
            <option value="grammar">Grammar Practice</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold text-[#a0a0a0] ml-2 flex items-center gap-1">
            <FaListUl size={10} /> List
          </label>
          <select
            name="list_id"
            value={filters.list_id}
            onChange={onFilterChange}
            className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-xl px-4 py-2.5 text-sm focus:border-[#00c3ff] outline-none transition-all"
          >
            <option value="">All Lists</option>
            {lists.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold text-[#a0a0a0] ml-2 flex items-center gap-1">
            <FaTags size={10} /> Word Type
          </label>
          <input
            type="text"
            name="word_type"
            placeholder="Verb, Noun..."
            value={filters.word_type}
            onChange={onFilterChange}
            className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-xl px-4 py-2.5 text-sm focus:border-[#00c3ff] outline-none transition-all"
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold text-[#a0a0a0] ml-2 flex items-center gap-1">
            <FaCalendarAlt size={10} /> Start Date
          </label>
          <input
            type="date"
            name="start_date"
            value={filters.start_date}
            onChange={onFilterChange}
            className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-xl px-4 py-2.5 text-sm focus:border-[#00c3ff] outline-none transition-all [color-scheme:dark]"
          />
        </div>

        <div className="flex items-end sm:col-span-2 lg:col-span-1 mt-2 lg:mt-0">
          <button
            onClick={onApply}
            className="w-full py-3 sm:py-2.5 bg-[#00c3ff] text-black font-bold rounded-xl hover:bg-white transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] active:scale-95"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </section>
  );
}
