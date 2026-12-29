import { FaSearch } from 'react-icons/fa';

export default function WordDictionarySearch({
  searchWord,
  setSearchWord,
  useContextMode,
  setUseContextMode,
  aiContext,
  setAiContext,
  aiLoading,
  searchResults,
  onSearch,
  onSelectResult
}) {
  return (
    <div className="bg-[#0e0c1d]/60 backdrop-blur-[10px] border border-[#00c3ff]/20 p-6 md:p-8 rounded-[20px] mb-8 shadow-[0_5px_15px_rgba(0,0,0,0.3)]">
      <h2 className="text-[1.5rem] font-bold mb-1 text-white transition-colors duration-300 flex items-center gap-3 drop-shadow-[0_0_5px_rgba(0,195,255,0.3)]">
        <FaSearch className="text-[#00c3ff]" />
        Dictionary Search
      </h2>
      <p className="text-[#a0a0a0] text-sm mb-6">
        Use the <span className="text-white font-bold">Standard Dictionary API</span> (English only) by default.
      </p>

      <form onSubmit={onSearch} className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            value={searchWord}
            onChange={(e) => setSearchWord(e.target.value)}
            placeholder="Enter word to search..."
            className="flex-grow bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3.5 text-white placeholder-[#a0a0a0]/50 focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
          />
          <button
            type="submit"
            disabled={aiLoading || !searchWord.trim()}
            className="px-8 py-3.5 bg-[#00c3ff]/20 border border-[#00c3ff]/50 text-[#00c3ff] hover:bg-[#00c3ff]/40 hover:shadow-[0_0_20px_rgba(0,195,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed font-bold uppercase tracking-wider rounded-[15px] transition-all flex items-center justify-center min-w-[140px]"
          >
            {aiLoading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#00c3ff] border-t-transparent" />
            ) : (
              'Search'
            )}
          </button>
        </div>

        <div className="flex items-center gap-3 mt-2">
          <button
            type="button"
            onClick={() => setUseContextMode(!useContextMode)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              useContextMode ? 'bg-[#00c3ff]' : 'bg-[#a0a0a0]/30 border border-[#00c3ff]/30'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                useContextMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <div className="flex flex-col">
            <span className={`text-sm font-bold tracking-wide ${useContextMode ? 'text-[#00c3ff]' : 'text-white'}`}>
              Use AI Search
            </span>
            <span className="text-xs text-[#a0a0a0]">
              {useContextMode ? 'AI enabled: Add context for higher precision (Any language).' : 'AI disabled.'}
            </span>
          </div>
        </div>

        {useContextMode && (
          <div className="flex flex-col gap-1">
            <textarea
              value={aiContext}
              onChange={(e) => setAiContext(e.target.value)}
              placeholder="Where did you read this word? Paste the sentence here..."
              maxLength={300}
              className="mt-2 w-full bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white placeholder-[#a0a0a0]/50 focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300 min-h-[100px]"
            />
            <span className="text-[10px] text-[#a0a0a0] self-end">{aiContext.length} / 300</span>
          </div>
        )}
      </form>

      {searchResults.length > 0 && (
        <div className="mt-8 space-y-4">
          <h3 className="text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-4 border-b border-[#00c3ff]/20 pb-2">
            Search Results
          </h3>
          {searchResults.map((res, idx) => (
            <div
              key={idx}
              onClick={() => onSelectResult(res)}
              className="group cursor-pointer bg-[#071320] border border-[#00c3ff]/20 hover:border-[#00c3ff] p-5 rounded-[15px] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_5px_15px_rgba(0,195,255,0.2)]"
            >
              <div className="flex justify-between items-start">
                <h4 className="text-xl font-bold text-white group-hover:text-[#00c3ff] transition-colors">
                  {res.name}
                </h4>
                <span className="text-[10px] bg-[#00c3ff]/10 text-[#00c3ff] border border-[#00c3ff]/30 uppercase font-bold tracking-wider px-3 py-1.5 rounded-full">
                  Select This
                </span>
              </div>
              <p className="text-[#a0a0a0] mt-2 text-[0.95rem] leading-[1.4] whitespace-pre-wrap">{res.meaning}</p>
              {(res.past || res.gerund || res.participle) && (
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#00c3ff]/80 font-medium bg-[#00c3ff]/5 p-2 rounded-lg border border-[#00c3ff]/10 inline-flex">
                  {res.past && (
                    <span>
                      <span className="text-[#a0a0a0] uppercase tracking-wider text-[9px] mr-1">Past:</span> {res.past}
                    </span>
                  )}
                  {res.gerund && (
                    <span>
                      <span className="text-[#a0a0a0] uppercase tracking-wider text-[9px] mr-1">Gerund:</span> {res.gerund}
                    </span>
                  )}
                  {res.participle && (
                    <span>
                      <span className="text-[#a0a0a0] uppercase tracking-wider text-[9px] mr-1">Participle:</span> {res.participle}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
