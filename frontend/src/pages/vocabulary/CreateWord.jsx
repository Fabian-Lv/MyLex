import { useNavigate } from 'react-router-dom';
import { GrPrevious } from 'react-icons/gr';
import { FaSave } from 'react-icons/fa';
import { MdDeleteOutline } from 'react-icons/md';
import { useVocabulary } from '../../hooks/vocabulary/useVocabulary';
import { useAi } from '../../hooks/common/useAi';
import { useCreateWord } from '../../hooks/vocabulary/useCreateWord';
import WordDictionarySearch from '../../components/vocabulary/wordForm/WordDictionarySearch';
import WordTypeSelector from '../../components/vocabulary/wordForm/WordTypeSelector';
import WordImageSelector from '../../components/vocabulary/wordForm/WordImageSelector';

export default function CreateWord() {
  const navigate = useNavigate();
  const { lists, addWord, fetchLists } = useVocabulary();
  const { searchDictionary, loading: aiLoading } = useAi();

  const {
    searchWord, setSearchWord, useContextMode, setUseContextMode, searchResults, aiContext,
    setAiContext, handleSubmit, handleSelectResult, handleSearch,
    error, formData, setFormData, imageQuery, setImageQuery, imageResults,
    isSearchingImages, imageError, imagePage, handleImageSearchSubmit,
    handleLoadMoreImages, toggleListSelection, toggleWordType, saving, successMessage
  } = useCreateWord(lists, addWord, fetchLists, searchDictionary, aiLoading);

  return (
    <div className="min-h-screen bg-[#071320] text-white p-6 md:p-12 font-sans relative z-[1] overflow-hidden">
      <div className="max-w-5xl mx-auto relative z-10">
        <header className="mb-12 border-b-2 border-[#00c3ff]/30 pb-6 flex flex-col items-start gap-4">
          <button
            onClick={() => navigate(-1)}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors duration-300 font-bold uppercase tracking-widest text-xs"
          >
            <GrPrevious className="w-4 h-4 mr-2 transform group-hover:-translate-x-1 transition-transform duration-300" />
            Back
          </button>

          <h1 className="text-3xl md:text-[2.5rem] font-bold text-white drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] tracking-wide">
            Create a <span className="text-[#00c3ff]">Word</span>
          </h1>
          <p className="text-[#a0a0a0] mt-2 font-medium tracking-wide">
            Search the dictionary or manually add a new word with full details.
          </p>
        </header>

        {error && (
          <div className="bg-blue-600/10 border border-blue-500/50 text-white font-bold p-4 rounded-[15px] mb-8 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-600/10 border border-green-500/50 text-green-400 font-bold p-4 rounded-[15px] mb-8 shadow-[0_0_15px_rgba(34,197,94,0.2)]">
            {successMessage}
          </div>
        )}

        <WordDictionarySearch
          searchWord={searchWord}
          setSearchWord={setSearchWord}
          useContextMode={useContextMode}
          setUseContextMode={setUseContextMode}
          aiContext={aiContext}
          setAiContext={setAiContext}
          aiLoading={aiLoading}
          searchResults={searchResults}
          onSearch={handleSearch}
          onSelectResult={handleSelectResult}
        />

        <div id="details-section" className="bg-[#0e0c1d]/60 backdrop-blur-[10px] border border-[#00c3ff]/20 p-6 md:p-8 rounded-[20px] shadow-[0_5px_15px_rgba(0,0,0,0.3)]">
          <h2 className="text-[1.5rem] font-bold mb-6 text-white transition-colors duration-300 flex items-center gap-3 drop-shadow-[0_0_5px_rgba(0,195,255,0.3)] border-b border-[#00c3ff]/20 pb-4">
            <span className="text-[#00c3ff]">Aa</span>
            Word Full Details
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-2">
                  Word <span className="text-white">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
                />
              </div>

              <WordTypeSelector
                value={formData.word_types}
                onChange={(val) => setFormData({ ...formData, word_types: val })}
                onToggleType={toggleWordType}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#071320]/50 p-4 rounded-[15px] border border-[#00c3ff]/10">
              <div>
                <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-2">Past</label>
                <input
                  type="text"
                  value={formData.past}
                  onChange={(e) => setFormData({ ...formData, past: e.target.value })}
                  className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-2.5 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-2">Gerund (-ing)</label>
                <input
                  type="text"
                  value={formData.gerund}
                  onChange={(e) => setFormData({ ...formData, gerund: e.target.value })}
                  className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-2.5 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-2">Participle</label>
                <input
                  type="text"
                  value={formData.participle}
                  onChange={(e) => setFormData({ ...formData, participle: e.target.value })}
                  className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-2.5 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300 text-sm"
                />
              </div>
            </div>

            <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-2">
              Meanings / Translations
            </label>
            <div className="space-y-3">
              {Array.isArray(formData.meaning) &&
                formData.meaning.map((m, i) => (
                  <div key={i} className="flex items-center gap-3 bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 group">
                    <p className="flex-grow text-white text-sm">{m}</p>
                    <button
                      type="button"
                      onClick={() => {
                        const newMeanings = formData.meaning.filter((_, index) => index !== i);
                        setFormData({ ...formData, meaning: newMeanings });
                      }}
                      className="text-[#a0a0a0] hover:text-white transition-colors"
                      title="Delete meaning"
                    >
                      <MdDeleteOutline size={22} />
                    </button>
                  </div>
                ))}

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  id="new-meaning-input"
                  placeholder="Add another definition..."
                  className="flex-grow bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = e.target.value.trim();
                      if (val) {
                        const current = Array.isArray(formData.meaning) ? formData.meaning : [];
                        setFormData({ ...formData, meaning: [...current, val] });
                        e.target.value = '';
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const input = document.getElementById('new-meaning-input');
                    const val = input.value.trim();
                    if (val) {
                      const current = Array.isArray(formData.meaning) ? formData.meaning : [];
                      setFormData({ ...formData, meaning: [...current, val] });
                      input.value = '';
                    }
                  }}
                  className="px-6 py-3 bg-[#00c3ff]/20 text-[#00c3ff] rounded-[15px] font-bold border border-[#00c3ff]/50 hover:bg-[#00c3ff]/40 transition-all"
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-2">
                Examples <span className="text-[#a0a0a0] lowercase font-normal">(one per line)</span>
              </label>
              <textarea
                value={formData.examples}
                onChange={(e) => setFormData({ ...formData, examples: e.target.value })}
                placeholder={'I love reading books.\nShe reads every day.'}
                className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300 min-h-[80px]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-2">
                  Synonyms <span className="text-[#a0a0a0] lowercase font-normal">(comma separated)</span>
                </label>
                <input
                  type="text"
                  value={formData.synonyms}
                  onChange={(e) => setFormData({ ...formData, synonyms: e.target.value })}
                  className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-2">
                  Antonyms <span className="text-[#a0a0a0] lowercase font-normal">(comma separated)</span>
                </label>
                <input
                  type="text"
                  value={formData.antonyms}
                  onChange={(e) => setFormData({ ...formData, antonyms: e.target.value })}
                  className="w-full bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
                />
              </div>
            </div>

            <WordImageSelector
              imageQuery={imageQuery}
              setImageQuery={setImageQuery}
              isSearchingImages={isSearchingImages}
              imagePage={imagePage}
              imageError={imageError}
              imageResults={imageResults}
              formData={formData}
              setFormData={setFormData}
              onSearchSubmit={handleImageSearchSubmit}
              onLoadMore={handleLoadMoreImages}
            />

            <div>
              <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-3">
                Save to Lists
              </label>
              {lists.length === 0 ? (
                <p className="text-sm text-[#a0a0a0] italic">
                  No lists available. You should create one first!
                </p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {lists.map((list) => {
                    const isSelected = formData.list_ids.includes(list.id);
                    return (
                      <button
                        type="button"
                        key={list.id}
                        onClick={() => toggleListSelection(list.id)}
                        className={`px-4 py-2 rounded-[10px] text-sm font-bold tracking-wide transition-all border ${
                          isSelected
                            ? 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff] shadow-[0_0_10px_rgba(0,195,255,0.3)]'
                            : 'bg-[#071320] border-[#00c3ff]/30 text-[#a0a0a0] hover:border-[#00c3ff]/60 hover:text-white'
                        }`}
                      >
                        {list.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-[#00c3ff]/20 flex justify-end">
              <button
                type="submit"
                disabled={saving || !formData.name.trim()}
                className="px-8 py-3.5 bg-[#0e0c1d]/60 border border-[#00c3ff]/50 text-[#00c3ff] hover:bg-[#00c3ff]/20 shadow-[0_0_10px_rgba(0,195,255,0.2)] hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] font-bold uppercase tracking-wider rounded-full transition-all duration-300 disabled:opacity-50 flex items-center"
              >
                {saving ? (
                  <>
                    <div className="h-5 w-5 mr-3 animate-spin rounded-full border-2 border-[#00c3ff] border-t-transparent" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FaSave className="mr-2" size={18} />
                    Save Word
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
