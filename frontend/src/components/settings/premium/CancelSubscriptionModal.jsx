import { FaSpinner, FaExclamationTriangle } from 'react-icons/fa';

export default function CancelSubscriptionModal({
  open,
  currentTier,
  cancelling,
  onClose,
  onConfirm
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#0f1c2e] border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <FaExclamationTriangle className="text-red-400 text-2xl" />
          <h3 className="text-xl font-bold text-white">Cancel Subscription</h3>
        </div>
        <p className="text-gray-300 mb-2">
          Are you sure you want to cancel your <span className="font-bold text-blue-400 capitalize">{currentTier}</span> plan?
        </p>
        <p className="text-gray-400 text-sm mb-6">
          You will immediately lose access to all premium features and return to the free plan. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={cancelling}
            className="flex-1 py-3 rounded-xl bg-white/10 text-white font-semibold hover:bg-white/20 transition-all"
          >
            Keep Plan
          </button>
          <button
            onClick={onConfirm}
            disabled={cancelling}
            className="flex-1 py-3 rounded-xl bg-red-500/80 text-white font-semibold hover:bg-red-500 transition-all flex items-center justify-center gap-2"
          >
            {cancelling ? <FaSpinner className="animate-spin" /> : 'Yes, Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
}
