import { useState, useEffect, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';
import { premiumService } from '../../services/premiumService';
import { AuthContext } from '../../contexts/AuthContext';

export function usePremium() {
  const { user, setUser } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const checkoutSuccess = searchParams.get('success') === 'true';
  const checkoutCanceled = searchParams.get('canceled') === 'true';

  const [billingCycle, setBillingCycle] = useState('monthly');
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [subscriptionInfo, setSubscriptionInfo] = useState(null);

  const currentTier = user?.subscription_tier || 'free';

  useEffect(() => {
    let retryTimer = null;
    const fetchStatus = async (isRetry = false) => {
      try {
        const data = await premiumService.getSubscriptionStatus();
        setSubscriptionInfo(data);
        if (data?.subscription_tier && user && data.subscription_tier !== user.subscription_tier) {
          const updatedUser = { ...user, subscription_tier: data.subscription_tier };
          setUser(updatedUser);
          localStorage.setItem('mylex_user', JSON.stringify(updatedUser));
        } else if (checkoutSuccess && data?.subscription_tier === 'free' && !isRetry) {
          // Webhook may arrive slightly after redirect; poll once more
          retryTimer = setTimeout(() => fetchStatus(true), 2500);
        }
      } catch {
        // Silently fail — not critical
      }
    };
    fetchStatus();
    return () => {
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [checkoutSuccess]);

  const handleSubscribe = async (tier) => {
    if (tier === 'free') return;
    setLoadingPlan(tier);
    try {
      const data = await premiumService.createCheckoutSession(tier, billingCycle);
      if (data?.url) {
        window.location.href = data.url;
      } else {
        alert('Could not start checkout session.');
        setLoadingPlan(null);
      }
    } catch (e) {
      alert(e.response?.data?.detail || 'Error starting checkout. Please try again.');
      setLoadingPlan(null);
    }
  };

  const handleCancelSubscription = async () => {
    setCancelling(true);
    try {
      const result = await premiumService.cancelSubscription();
      if (result.status === 'success') {
        const updatedUser = { ...user, subscription_tier: 'free' };
        setUser(updatedUser);
        localStorage.setItem('mylex_user', JSON.stringify(updatedUser));
        setSubscriptionInfo({ subscription_tier: 'free', has_active_subscription: false });
        setShowCancelModal(false);
      }
    } catch (e) {
      alert(e.response?.data?.detail || 'Error canceling subscription.');
    } finally {
      setCancelling(false);
    }
  };

  return {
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
  };
}
