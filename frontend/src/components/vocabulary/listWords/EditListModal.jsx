import { LANGUAGES } from '../../../config/constants';

export default function EditListModal({
  open,
  newTitle,
  setNewTitle,
  newPrivacy,
  setNewPrivacy,
  newLanguage,
  setNewLanguage,
  onClose,
  onSave,
  onDeleteList
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#071320]/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative bg-[#0e0c1d]/80 backdrop-blur-[15px] rounded-[20px] w-full max-w-sm p-8 shadow-[0_10px_30px_rgba(0,0,0,0.8)] border border-[#00c3ff]/30">
        <h3 className="text-[1.5rem] font-bold mb-6 text-white drop-shadow-[0_0_10px_rgba(0,195,255,0.5)]">
          Edit <span className="text-[#00c3ff]">List</span>
        </h3>

        <label className="block text-[11px] font-bold text-[#00c3ff]/80 uppercase tracking-widest mb-2">Name</label>
        <input
          type="text"
          placeholder="New List Name"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="w-full mb-4 bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white placeholder-[#a0a0a0]/40 focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
        />

        <label className="block text-[11px] font-bold text-[#00c3ff]/80 uppercase tracking-widest mb-2">Privacy</label>
        <select
          value={newPrivacy}
          onChange={(e) => setNewPrivacy(e.target.value)}
          className="w-full mb-4 bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
        >
          <option value="public">Public</option>
          <option value="friends">Friends Only</option>
          <option value="private">Private</option>
        </select>

        <label className="block text-[11px] font-bold text-[#00c3ff]/80 uppercase tracking-widest mb-2">Language</label>
        <select
          value={newLanguage}
          onChange={(e) => setNewLanguage(e.target.value)}
          className="w-full mb-6 bg-[#071320] border border-[#00c3ff]/30 rounded-[15px] px-4 py-3 text-white focus:outline-none focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff] transition-all duration-300"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>{lang}</option>
          ))}
        </select>

        <div className="flex flex-col gap-4">
          <div className="flex gap-4 justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-full font-bold text-[#a0a0a0] hover:text-[#00c3ff] hover:bg-[#00c3ff]/10 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              className="px-5 py-2.5 rounded-full font-bold bg-[#0e0c1d]/60 border border-[#00c3ff]/50 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:shadow-[0_0_15px_rgba(0,195,255,0.4)] transition-all"
            >
              Save
            </button>
          </div>
          <div className="border-t border-[#00c3ff]/20 pt-4 mt-2 flex justify-between items-center">
            <span className="text-xs text-[#a0a0a0]">Danger Zone</span>
            <button
              onClick={() => {
                onClose();
                onDeleteList();
              }}
              className="px-4 py-2 rounded-full text-xs font-bold bg-white/10 text-white border border-white/30 hover:bg-white/20 transition-colors"
            >
              Delete List
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
