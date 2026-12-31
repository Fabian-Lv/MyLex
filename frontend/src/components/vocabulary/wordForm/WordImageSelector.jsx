import { FaImage, FaChevronDown } from 'react-icons/fa';

export default function WordImageSelector({
  title = 'Image Selection',
  imageQuery,
  setImageQuery,
  isSearchingImages,
  imagePage,
  imageError,
  imageResults,
  formData,
  setFormData,
  onSearchSubmit,
  onLoadMore
}) {
  return (
    <div className="bg-[#071320]/50 p-5 rounded-[20px] border border-[#00c3ff]/10">
      <label className="block text-xs font-bold text-[#00c3ff] uppercase tracking-widest mb-3 flex items-center gap-2">
        <FaImage /> {title}
      </label>

      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <input
          type="text"
          value={imageQuery}
          onChange={(e) => setImageQuery(e.target.value)}
          placeholder="Search image..."
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onSearchSubmit(e);
            }
          }}
          className="flex-grow bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
        />
        <button
          type="button"
          onClick={onSearchSubmit}
          disabled={isSearchingImages}
          className="px-6 py-3 bg-[#00c3ff]/20 text-[#00c3ff] hover:bg-[#00c3ff]/30 font-bold uppercase tracking-wider rounded-[15px] transition-all flex items-center justify-center min-w-[140px] border border-[#00c3ff]/50 disabled:opacity-50"
        >
          {isSearchingImages && imagePage === 1 ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#00c3ff] border-t-transparent" />
          ) : (
            'Search'
          )}
        </button>
      </div>

      {imageError && (
        <div className="mb-4 rounded-[12px] border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-300" role="alert">
          {imageError}
        </div>
      )}

      {imageResults.length > 0 && (
        <div className="mb-4">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {imageResults.map((result, i) => (
              <div
                key={i}
                className={`cursor-pointer rounded-[10px] overflow-hidden border-2 transition-all duration-200 aspect-square ${
                  formData.image === result.link
                    ? 'border-[#00c3ff] shadow-[0_0_15px_rgba(0,195,255,0.6)] scale-105 z-10'
                    : 'border-transparent hover:border-[#00c3ff]/50'
                }`}
                onClick={() =>
                  setFormData({
                    ...formData,
                    image: result.link,
                    pixabay_id: result.pixabay_id ?? null,
                    image_page_url: result.page_url ?? null
                  })
                }
              >
                <img src={result.link} alt={result.title} className="w-full h-full object-cover" loading="lazy" />
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={onLoadMore}
              disabled={isSearchingImages}
              className="flex items-center gap-2 text-xs font-bold text-[#00c3ff] uppercase tracking-widest hover:text-white transition-colors"
            >
              {isSearchingImages && imagePage > 1 ? (
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-[#00c3ff] border-t-transparent" />
              ) : (
                <FaChevronDown />
              )}
              Load More Images
            </button>
          </div>
        </div>
      )}

      <div className="mt-4">
        <label className="block text-[10px] font-bold text-[#a0a0a0] uppercase tracking-widest mb-2">
          Or paste image URL directly:
        </label>
        <input
          type="url"
          value={formData.image}
          onChange={(e) =>
            setFormData({ ...formData, image: e.target.value, pixabay_id: null, image_page_url: null })
          }
          placeholder="https://example.com/image.jpg"
          className="w-full bg-[#071320] border border-[#00c3ff]/20 rounded-[15px] px-4 py-2.5 text-[#a0a0a0] text-sm focus:outline-none focus:border-[#00c3ff]/50 transition-all duration-300"
        />
      </div>
    </div>
  );
}
