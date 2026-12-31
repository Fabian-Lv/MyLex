import { FaExclamationTriangle } from 'react-icons/fa';

export default function DeleteAccountModal({
  open,
  confirmText,
  onChangeConfirmText,
  deletingAccount,
  onClose,
  onConfirm
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="bg-[#0e0c1d] border border-rose-500/40 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center shrink-0">
            <FaExclamationTriangle size={20} />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">Delete Account Permanently</h3>
            <p className="text-xs text-rose-300">This action cannot be undone.</p>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          All your vocabulary lists, statistics, error history, writing documents, and any active subscription will be permanently deleted. Type <strong className="text-white">DELETE</strong> below to confirm.
        </p>

        <input
          type="text"
          value={confirmText}
          onChange={(e) => onChangeConfirmText(e.target.value)}
          placeholder="Type DELETE to confirm"
          className="w-full bg-[#071320] border border-white/15 rounded-xl px-4 py-3 text-sm text-white focus:border-rose-500 outline-none"
        />

        <div className="flex gap-3">
          <button
            type="button"
            disabled={deletingAccount}
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deletingAccount || confirmText !== 'DELETE'}
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-black uppercase tracking-wider disabled:opacity-40 cursor-pointer"
          >
            {deletingAccount ? 'Deleting...' : 'Confirm Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
