import React, { useState, useEffect, useContext } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { premiumService } from '../../services/premiumService';
import { FaSpinner, FaCrown, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import { AuthContext } from '../../contexts/AuthContext';

const Premium = ({ embedded = false }) => {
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
      } catch (e) {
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
        // Update user in AuthContext and localStorage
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

  const plans = [
    {
      name: 'Free',
      description: 'Ideal for trying out the core features of the app.',
      price: { monthly: 0, yearly: 0 },
      features: [
        'Up to 15 lists (30 words each)',
        '20 AI Dictionary queries/day',
        '10 AI Grammar Analysis/day',
        '5 AI Writing Corrections/day',
        '30 AI Pronunciation helps/day',
        '5 AI Neural Voice plays/day (Unlimited Browser Voices)',
      ],
      buttonText: 'Current Plan',
      buttonVariant: 'bg-gray-800 text-gray-300 cursor-default',
      popular: false,
    },
    {
      name: 'Pro',
      description: 'For learners who want to keep studying without hitting daily limits.',
      price: { monthly: 5.99, yearly: 49.99 },
      features: [
        'Up to 50 lists (100 words each)',
        '100 AI Dictionary queries/day',
        '50 AI Grammar Analysis/day',
        '25 AI Writing Corrections/day',
        '150 AI Pronunciation helps/day',
        '80 AI Neural Voice plays/day (Unlimited Browser Voices)',
      ],
      buttonText: 'Choose Pro',
      buttonVariant: 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 shadow-lg shadow-blue-500/30 transition-all hover:scale-105',
      popular: true,
    },
    {
      name: 'Premium',
      description: 'Study, write, and practice as much as you want with full freedom.',
      price: { monthly: 12.99, yearly: 99.99 },
      features: [
        'Unlimited lists (500 words each)',
        'Unlimited AI Dictionary*',
        'Unlimited AI Grammar Analysis*',
        'Unlimited AI Writing Corrections*',
        'Unlimited AI Pronunciation Help*',
        'Unlimited AI Neural Voices (OpenAI TTS)*',
      ],
      buttonText: 'Choose Premium',
      buttonVariant: 'bg-gradient-to-r from-[#00c3ff] to-blue-600 text-white hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] shadow-lg shadow-blue-500/30 transition-all hover:scale-105',
      popular: false,
    }
  ];

  const getButtonProps = (plan) => {
    const tierKey = plan.name.toLowerCase();
    if (tierKey === currentTier) {
      return {
        text: 'Current Plan',
        variant: 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 cursor-default',
        disabled: true
      };
    }
    if (tierKey === 'free') {
      return {
        text: currentTier !== 'free' ? 'Free Plan' : 'Current Plan',
        variant: 'bg-gray-800 text-gray-300 cursor-default',
        disabled: true
      };
    }
    return {
      text: plan.buttonText,
      variant: plan.buttonVariant,
      disabled: false
    };
  };

  const compareFeatures = [
    { label: 'Vocabulary Lists', free: '15 Max', pro: '50 Max', premium: 'Unlimited' },
    { label: 'Words per List', free: '30', pro: '100', premium: '500' },
    { label: 'AI Dictionary (Daily)', free: '20', pro: '100', premium: 'Unlimited*' },
    { label: 'Contextual Dictionary (Weekly)', free: '30', pro: '150', premium: 'Unlimited*' },
    { label: 'Grammar Analysis (Daily)', free: '10', pro: '50', premium: 'Unlimited*' },
    { label: 'AI Grammar Exercises (Daily)', free: '10', pro: '50', premium: 'Unlimited*' },
    { label: 'Writing Corrections', free: '5', pro: '25', premium: 'Unlimited*' },
    { label: 'AI Pronunciation Help (Daily)', free: '30', pro: '150', premium: 'Unlimited*' },
    { label: 'AI Neural Voices (Daily)', free: '5', pro: '80', premium: 'Unlimited*' },
    { label: 'Browser Voices', free: 'Unlimited', pro: 'Unlimited', premium: 'Unlimited' },
  ];

  const wrapperClass = embedded
    ? 'text-white py-4 relative'
    : 'min-h-screen bg-gradient-to-b from-[#071320] via-[#0a1f35] to-[#071320] text-white py-12 px-4 sm:px-6 lg:px-8 overflow-hidden relative';

  return (
    <div className={wrapperClass}>
      {!embedded && (
        <>
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] -z-10 mix-blend-screen pointer-events-none"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-indigo-600/20 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none"></div>
        </>
      )}

      <div className={`${embedded ? 'w-full space-y-12' : 'max-w-7xl mx-auto space-y-16'} relative z-10`}>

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

        {/* Active Subscription Banner */}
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
                onClick={() => setShowCancelModal(true)}
                className="px-5 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm font-semibold hover:bg-red-500/30 transition-all"
              >
                Cancel Subscription
              </button>
            </div>
          </div>
        )}

        {/* Header Section */}
        <div className="text-center space-y-6">
          <h2 className={`${embedded ? 'text-3xl md:text-4xl' : 'text-5xl md:text-6xl'} font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#00c3ff] to-white drop-shadow-sm`}>
            Learn Without Limits
          </h2>
          <p className={`${embedded ? 'text-base' : 'text-xl'} text-blue-200/80 max-w-2xl mx-auto font-light`}>
            Level up your learning with uninterrupted artificial intelligence.
            Choose the plan that best matches your learning goals.
          </p>

          {/* Billing Toggle */}
          <div className="flex justify-center mt-8">
            <div className="relative flex bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-1.5">
              <button
                className={`relative w-32 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${billingCycle === 'monthly' ? 'text-white shadow-md' : 'text-gray-400 hover:text-gray-200'}`}
                onClick={() => setBillingCycle('monthly')}
              >
                {billingCycle === 'monthly' && (
                  <span className="absolute inset-0 bg-blue-500/80 backdrop-blur-sm rounded-xl -z-10"></span>
                )}
                Monthly
              </button>
              <button
                className={`relative w-32 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${billingCycle === 'yearly' ? 'text-white shadow-md' : 'text-gray-400 hover:text-gray-200'}`}
                onClick={() => setBillingCycle('yearly')}
              >
                {billingCycle === 'yearly' && (
                  <span className="absolute inset-0 bg-blue-500/80 backdrop-blur-sm rounded-xl -z-10"></span>
                )}
                Yearly <span className="text-xs text-emerald-400 ml-1">-20%</span>
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => {
            const btnProps = getButtonProps(plan);
            return (
              <div
                key={plan.name}
                className={`relative flex flex-col p-8 rounded-3xl backdrop-blur-xl border ${plan.popular
                    ? 'bg-blue-900/20 border-blue-500/50 transform md:-translate-y-4 shadow-2xl shadow-blue-900/50'
                    : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10'
                  } transition-all duration-300 group`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 inset-x-0 flex justify-center">
                    <span className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-bold px-3 py-1 uppercase tracking-wider rounded-full shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}

                {plan.name.toLowerCase() === currentTier && (
                  <div className="absolute -top-4 right-4">
                    <span className="bg-emerald-500/90 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                      <FaCrown className="text-white" /> Active
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <h3 className={`text-2xl font-bold ${plan.popular ? 'text-blue-400' : 'text-white'}`}>{plan.name}</h3>
                  <p className="text-gray-400 text-sm mt-2 min-h-[60px] italic">{plan.description}</p>
                </div>

                <div className="mb-6 flex items-baseline text-white">
                  <span className="text-5xl font-extrabold tracking-tight">
                    ${plan.price[billingCycle]}
                  </span>
                  <span className="text-gray-400 ml-2">/{billingCycle === 'yearly' ? 'year' : 'month'}</span>
                </div>

                {billingCycle === 'yearly' && plan.price.yearly > 0 && (
                  <p className="text-sm text-emerald-400 mb-6 font-medium">Billed ${plan.price.yearly} annually</p>
                )}

                <button
                  className={`w-full py-4 rounded-xl font-bold text-lg mb-8 flex justify-center items-center gap-2 ${btnProps.variant} ${loadingPlan === plan.name.toLowerCase() ? 'opacity-70 cursor-wait' : ''}`}
                  onClick={() => handleSubscribe(plan.name.toLowerCase())}
                  disabled={btnProps.disabled || loadingPlan}
                >
                  {loadingPlan === plan.name.toLowerCase() ? <FaSpinner className="animate-spin" /> : btnProps.text}
                </button>

                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">What's included?</h4>
                  <ul className="space-y-4">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <svg className="h-5 w-5 text-blue-400 mr-3 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Comparison Table */}
        <div className="pt-8 pb-8">
          <h2 className="text-3xl font-bold text-center mb-10 text-white">Plan Limits Comparison</h2>
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0a1f35]/50 backdrop-blur-xl shadow-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-5 text-gray-400 font-semibold text-sm uppercase tracking-wider bg-black/20 w-1/4">Feature</th>
                  <th className="p-5 font-bold text-white text-center border-l border-white/5 bg-black/10 w-1/4">Free</th>
                  <th className="p-5 font-bold text-blue-400 text-center border-l border-white/5 bg-blue-900/10 w-1/4">Pro</th>
                  <th className="p-5 font-bold text-[#00c3ff] text-center border-l border-white/5 bg-[#00c3ff]/10 w-1/4">Premium</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {compareFeatures.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 text-sm font-medium text-gray-300 border-r border-white/5">{row.label}</td>
                    <td className="p-4 text-sm text-gray-400 text-center border-r border-white/5">{row.free}</td>
                    <td className="p-4 text-sm text-blue-300 text-center border-r border-white/5 font-semibold">{row.pro}</td>
                    <td className="p-4 text-sm text-[#00c3ff] text-center font-bold bg-[#00c3ff]/5">{row.premium}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-center text-xs text-gray-500 mt-4 italic">
            * Unlimited subject to our{' '}
            <Link to="/terms" className="text-[#00c3ff] hover:underline not-italic font-semibold">
              Fair Use Policy
            </Link>{' '}
            to protect the system from automated abuse. Paid plans renew automatically until canceled; see{' '}
            <Link to="/terms" className="text-[#00c3ff] hover:underline not-italic font-semibold">
              Billing &amp; Refund Terms
            </Link>.
          </p>
        </div>

      </div>

      {/* Cancel Subscription Modal */}
      {showCancelModal && (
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
                onClick={() => setShowCancelModal(false)}
                disabled={cancelling}
                className="flex-1 py-3 rounded-xl bg-white/10 text-white font-semibold hover:bg-white/20 transition-all"
              >
                Keep Plan
              </button>
              <button
                onClick={handleCancelSubscription}
                disabled={cancelling}
                className="flex-1 py-3 rounded-xl bg-red-500/80 text-white font-semibold hover:bg-red-500 transition-all flex items-center justify-center gap-2"
              >
                {cancelling ? <FaSpinner className="animate-spin" /> : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Premium;
