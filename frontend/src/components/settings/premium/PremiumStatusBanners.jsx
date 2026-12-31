import { FaCrown, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';

export default function PremiumStatusBanners({
  checkoutSuccess,
  checkoutCanceled,
  currentTier,
  subscriptionInfo,
  onOpenCancelModal
}) {
  return (
    <>
      {checkoutSuccess && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 rounded-2xl p-4 flex items-center gap-3 text-emerald-200">
          <FaCheckCircle className="text-emerald-400 text-xl shrink-0" />
          <span className="text-sm font-semibold">
            Payment completed! Your subscription status is being synced with your account.
          </span>
        </div>
      )}

      {checkoutCanceled && (
        <div className="bg-amber-500/15 border border-amber-500/40 rounded-2xl p-4 flex items-center gap-3 text-amber-200">
          <FaExclamationTriangle className="text-amber-400 text-xl shrink-0" />
          <span className="text-sm font-semibold">
            Checkout was canceled. No charges were made.
          </span>
        </div>
      )}

      {currentTier !== 'free' && subscriptionInfo?.has_active_subscription && (
        <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/30 rounded-2xl p-6 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FaCrown className="text-[#00c3ff] text-2xl" />
              <div>
                <h3 className="text-lg font-bold text-white">
                  Your current plan: <span className="text-[#00c3ff] capitalize">{currentTier}</span>
                </h3>
                <p className="text-sm text-gray-400">
                  You have an active subscription. You can cancel it at any time.
                </p>
              </div>
            </div>
            <button
              onClick={onOpenCancelModal}
              className="px-5 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm font-semibold hover:bg-red-500/30 transition-all"
            >
              Cancel Subscription
            </button>
          </div>
        </div>
      )}
    </>
  );
}
