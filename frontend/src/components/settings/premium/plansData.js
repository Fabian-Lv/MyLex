export const PREMIUM_PLANS = [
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
      '5 AI Neural Voice plays/day (Unlimited Browser Voices)'
    ],
    buttonText: 'Current Plan',
    buttonVariant: 'bg-gray-800 text-gray-300 cursor-default',
    popular: false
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
      '80 AI Neural Voice plays/day (Unlimited Browser Voices)'
    ],
    buttonText: 'Choose Pro',
    buttonVariant:
      'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 shadow-lg shadow-blue-500/30 transition-all hover:scale-105',
    popular: true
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
      'Unlimited AI Neural Voices (OpenAI TTS)*'
    ],
    buttonText: 'Choose Premium',
    buttonVariant:
      'bg-gradient-to-r from-[#00c3ff] to-blue-600 text-white hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] shadow-lg shadow-blue-500/30 transition-all hover:scale-105',
    popular: false
  }
];

export const COMPARE_FEATURES = [
  { label: 'Vocabulary Lists', free: '15 Max', pro: '50 Max', premium: 'Unlimited' },
  { label: 'Words per List', free: '30', pro: '100', premium: '500' },
  { label: 'AI Dictionary (Daily)', free: '20', pro: '100', premium: 'Unlimited*' },
  { label: 'Contextual Dictionary (Weekly)', free: '30', pro: '150', premium: 'Unlimited*' },
  { label: 'Grammar Analysis (Daily)', free: '10', pro: '50', premium: 'Unlimited*' },
  { label: 'AI Grammar Exercises (Daily)', free: '10', pro: '50', premium: 'Unlimited*' },
  { label: 'Writing Corrections', free: '5', pro: '25', premium: 'Unlimited*' },
  { label: 'AI Pronunciation Help (Daily)', free: '30', pro: '150', premium: 'Unlimited*' },
  { label: 'AI Neural Voices (Daily)', free: '5', pro: '80', premium: 'Unlimited*' },
  { label: 'Browser Voices', free: 'Unlimited', pro: 'Unlimited', premium: 'Unlimited' }
];

export function getPlanButtonProps(plan, currentTier) {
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
}
