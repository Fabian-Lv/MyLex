import { BsXLg } from 'react-icons/bs';

export default function MoveWordModal({
  open,
  wordToMove,
  lists,
  currentListId,
  onToggleDeleteMode,
  onMoveWord,
  onClose
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#071320]/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative bg-[#0e0c1d]/80 backdrop-blur-[15px] rounded-[20px] w-full max-w-md p-8 shadow-[0_10px_30px_rgba(0,0,0,0.8)] border border-[#00c3ff]/30">
        <div className="flex justify-between items-center mb-6 border-b border-[#00c3ff]/20 pb-4">
          <h3 className="text-xl font-bold text-white">
            Move <span className="text-[#00c3ff]">&quot;{wordToMove?.name}&quot;</span>
          </h3>
          <button onClick={onClose} className="text-[#a0a0a0] hover:text-white transition-colors">
            <BsXLg size={20} />
          </button>
        </div>

        <label className="flex items-center gap-3 mb-6 cursor-pointer text-[#a0a0a0] hover:text-white transition-colors text-sm">
          <input type="checkbox" onChange={onToggleDeleteMode} className="w-4 h-4 accent-[#00c3ff]" />
          Delete from current list after moving?
        </label>

        <p className="text-[11px] font-bold text-[#00c3ff]/80 uppercase tracking-widest mb-3">
          Select Target List
        </p>
        <div className="flex flex-col gap-2 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar text-[#a0a0a0] text-sm italic">
          {lists
            .filter((l) => l.id !== parseInt(currentListId, 10))
            .map((targetList) => (
              <button
                key={targetList.id}
                onClick={onMoveWord}
                className="w-full text-left px-4 py-3 rounded-[12px] bg-[#071320] border border-[#00c3ff]/20 text-white hover:border-[#00c3ff] hover:bg-[#00c3ff]/10 hover:text-[#00c3ff] transition-all duration-300"
              >
                {targetList.name}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
