import { usePremium } from '../../hooks/settings/usePremium';
import { PREMIUM_PLANS } from '../../components/settings/premium/plansData';
import PremiumStatusBanners from '../../components/settings/premium/PremiumStatusBanners';
import PremiumBillingHeader from '../../components/settings/premium/PremiumBillingHeader';
import PremiumPricingCard from '../../components/settings/premium/PremiumPricingCard';
import PremiumComparisonTable from '../../components/settings/premium/PremiumComparisonTable';
import CancelSubscriptionModal from '../../components/settings/premium/CancelSubscriptionModal';

export default function Premium({ embedded = false }) {
  const {
    checkoutSuccess,
    checkoutCanceled,
    billingCycle,
    setBillingCycle,
    loadingPlan,
    showCancelModal,
    setShowCancelModal,
    cancelling,
    subscriptionInfo,
    currentTier,
    handleSubscribe,
    handleCancelSubscription
  } = usePremium();

  const wrapperClass = embedded
    ? 'text-white py-4 relative'
    : 'min-h-screen bg-gradient-to-b from-[#071320] via-[#0a1f35] to-[#071320] text-white py-12 px-4 sm:px-6 lg:px-8 overflow-hidden relative';

  return (
    <div className={wrapperClass}>
      {!embedded && (
        <>
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] -z-10 mix-blend-screen pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-indigo-600/20 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none" />
        </>
      )}

      <div className={`${embedded ? 'w-full space-y-12' : 'max-w-7xl mx-auto space-y-16'} relative z-10`}>
        <PremiumStatusBanners
          checkoutSuccess={checkoutSuccess}
          checkoutCanceled={checkoutCanceled}
          currentTier={currentTier}
          subscriptionInfo={subscriptionInfo}
          onOpenCancelModal={() => setShowCancelModal(true)}
        />

        <PremiumBillingHeader
          embedded={embedded}
          billingCycle={billingCycle}
          onChangeCycle={setBillingCycle}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {PREMIUM_PLANS.map((plan) => (
            <PremiumPricingCard
              key={plan.name}
              plan={plan}
              billingCycle={billingCycle}
              currentTier={currentTier}
              loadingPlan={loadingPlan}
              onSubscribe={handleSubscribe}
            />
          ))}
        </div>

        <PremiumComparisonTable />
      </div>

      <CancelSubscriptionModal
        open={showCancelModal}
        currentTier={currentTier}
        cancelling={cancelling}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelSubscription}
      />
    </div>
  );
}
