import { FaSpinner, FaCrown } from 'react-icons/fa';
import { getPlanButtonProps } from './plansData';

export default function PremiumPricingCard({
  plan,
  billingCycle,
  currentTier,
  loadingPlan,
  onSubscribe
}) {
  const tierKey = plan.name.toLowerCase();
  const btnProps = getPlanButtonProps(plan, currentTier);

  return (
    <div
      className={`relative flex flex-col p-8 rounded-3xl backdrop-blur-xl border ${
        plan.popular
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

      {tierKey === currentTier && (
        <div className="absolute -top-4 right-4">
          <span className="bg-emerald-500/90 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
            <FaCrown className="text-white" /> Active
          </span>
        </div>
      )}

      <div className="mb-6">
        <h3 className={`text-2xl font-bold ${plan.popular ? 'text-blue-400' : 'text-white'}`}>
          {plan.name}
        </h3>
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
        className={`w-full py-4 rounded-xl font-bold text-lg mb-8 flex justify-center items-center gap-2 ${btnProps.variant} ${
          loadingPlan === tierKey ? 'opacity-70 cursor-wait' : ''
        }`}
        onClick={() => onSubscribe(tierKey)}
        disabled={btnProps.disabled || loadingPlan}
      >
        {loadingPlan === tierKey ? <FaSpinner className="animate-spin" /> : btnProps.text}
      </button>

      <div className="flex-1">
        <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
          What&apos;s included?
        </h4>
        <ul className="space-y-4">
          {plan.features.map((feature, i) => (
            <li key={i} className="flex items-start">
              <svg className="h-5 w-5 text-blue-400 mr-3 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-gray-300 text-sm">{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
