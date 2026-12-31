const DIFFICULTY_COLORS = {
  easy: 'text-blue-300',
  normal: 'text-blue-500',
  hard: 'text-white'
};

export default function DetailedProgressTable({ loading, stats }) {
  return (
    <section className="bg-[#0e0c1d]/60 backdrop-blur-xl border border-[#ffffff10] rounded-[30px] overflow-hidden shadow-xl">
      <div className="p-6 border-b border-[#ffffff10] flex justify-between items-center">
        <h2 className="font-bold text-lg">Detailed Progress Log</h2>
        <span className="text-xs text-[#a0a0a0] uppercase tracking-widest font-bold">
          {stats.length} Records Found
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-[#ffffff05] text-[10px] uppercase tracking-widest font-bold text-[#a0a0a0]">
            <tr>
              <th className="px-6 py-4">Word</th>
              <th className="px-6 py-4">Game</th>
              <th className="px-6 py-4">Result / Difficulty</th>
              <th className="px-6 py-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ffffff05]">
            {loading ? (
              <tr>
                <td colSpan="4" className="px-6 py-20 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#00c3ff] border-t-transparent" />
                    <p className="text-[#a0a0a0] italic">Loading records...</p>
                  </div>
                </td>
              </tr>
            ) : stats.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-20 text-center text-[#a0a0a0] italic">
                  No records found with these filters.
                </td>
              </tr>
            ) : (
              stats.map((row) => (
                <tr key={row.id} className="hover:bg-[#ffffff03] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-white group-hover:text-[#00c3ff] transition-colors">
                        {row.word?.name}
                      </span>
                      <span className="text-[10px] text-[#a0a0a0] italic">
                        {row.word?.meaning?.substring(0, 40)}...
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded bg-[#00c3ff10] text-[#00c3ff] text-[10px] font-bold uppercase tracking-wider">
                      {row.game}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {row.game === 'random' ? (
                      <span className={`text-[11px] font-bold uppercase ${DIFFICULTY_COLORS[row.difficulty] || 'text-white/70'}`}>
                        {row.difficulty}
                      </span>
                    ) : (
                      <span className={`text-[11px] font-bold uppercase ${row.is_correct ? 'text-[#00c3ff]' : 'text-white'}`}>
                        {row.is_correct ? 'Correct' : 'Mistake'}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-[#a0a0a0] text-xs">
                    {new Date(row.reviewed_at).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
