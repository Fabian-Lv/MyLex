export default function PremiumBillingHeader({ embedded, billingCycle, onChangeCycle }) {
  return (
    <div className="text-center space-y-6">
      <h2 className={`${embedded ? 'text-3xl md:text-4xl' : 'text-5xl md:text-6xl'} font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#00c3ff] to-white drop-shadow-sm`}>
        Learn Without Limits
      </h2>
      <p className={`${embedded ? 'text-base' : 'text-xl'} text-blue-200/80 max-w-2xl mx-auto font-light`}>
        Level up your learning with uninterrupted artificial intelligence.
        Choose the plan that best matches your learning goals.
      </p>

      <div className="flex justify-center mt-8">
        <div className="relative flex bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-1.5">
          <button
            className={`relative w-32 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${
              billingCycle === 'monthly' ? 'text-white shadow-md' : 'text-gray-400 hover:text-gray-200'
            }`}
            onClick={() => onChangeCycle('monthly')}
          >
            {billingCycle === 'monthly' && (
              <span className="absolute inset-0 bg-blue-500/80 backdrop-blur-sm rounded-xl -z-10" />
            )}
            Monthly
          </button>
          <button
            className={`relative w-32 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${
              billingCycle === 'yearly' ? 'text-white shadow-md' : 'text-gray-400 hover:text-gray-200'
            }`}
            onClick={() => onChangeCycle('yearly')}
          >
            {billingCycle === 'yearly' && (
              <span className="absolute inset-0 bg-blue-500/80 backdrop-blur-sm rounded-xl -z-10" />
            )}
            Yearly <span className="text-xs text-emerald-400 ml-1">-20%</span>
          </button>
        </div>
      </div>
    </div>
  );
}
