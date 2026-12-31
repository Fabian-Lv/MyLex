export default function DeleteWordModal({ open, wordToDelete, onClose, onConfirm }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#071320]/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative bg-[#0e0c1d]/80 backdrop-blur-[15px] rounded-[20px] w-full max-w-sm p-8 shadow-[0_10px_30px_rgba(0,0,0,0.8)] border border-[#00c3ff]/30 text-center">
        <h3 className="text-xl font-bold text-white mb-2">Delete Word</h3>
        <p className="text-[#a0a0a0] mb-6">
          Are you sure you want to delete{' '}
          <span className="text-[#00c3ff] font-bold">&quot;{wordToDelete?.name}&quot;</span>?
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full font-bold text-[#a0a0a0] hover:text-white hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2.5 rounded-full font-bold bg-white/10 text-white border border-white/30 hover:bg-white/20 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
