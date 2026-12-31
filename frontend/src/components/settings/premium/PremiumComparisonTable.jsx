import { Link } from 'react-router-dom';
import { COMPARE_FEATURES } from './plansData';

export default function PremiumComparisonTable() {
  return (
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
            {COMPARE_FEATURES.map((row, idx) => (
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
  );
}
