import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaFire } from 'react-icons/fa';

export default function ActivityChartCard({ overall, activityData }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="lg:col-span-2 bg-[#0e0c1d]/60 backdrop-blur-xl border border-[#00c3ff]/20 rounded-[30px] p-6 shadow-xl"
    >
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-6 gap-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <FaCalendarAlt className="text-[#00c3ff]" /> Recent Activity (7 Days)
        </h2>
        <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto">
          <div className="bg-[#0e0c1d]/60 backdrop-blur-md border border-[#00c3ff]/20 rounded-[20px] p-4 shadow-xl flex items-center justify-between flex-1">
            <div>
              <h3 className="text-[#00c3ff] font-bold uppercase tracking-widest text-xs mb-1">Current Streak</h3>
              <p className="text-2xl font-black text-white">{overall?.streak || 0} Days</p>
            </div>
            <FaFire className="text-[#00c3ff] opacity-50 ml-4" size={30} />
          </div>

          <div className="bg-[#0e0c1d]/60 backdrop-blur-md border border-[#00c3ff]/20 rounded-[20px] p-4 shadow-xl flex items-center justify-between flex-1">
            <div>
              <h3 className="text-[#a0a0a0] font-bold uppercase tracking-widest text-xs mb-1">Best Streak</h3>
              <p className="text-2xl font-black text-white">{overall?.longest_streak || 0} Days</p>
            </div>
            <FaFire className="text-white opacity-50 ml-4" size={30} />
          </div>
        </div>
      </div>

      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={activityData}>
            <defs>
              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00c3ff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00c3ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
            <XAxis dataKey="date" stroke="#a0a0a0" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#a0a0a0" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0e0c1d', border: '1px solid #00c3ff30', borderRadius: '12px' }}
              itemStyle={{ color: '#00c3ff' }}
            />
            <Area type="monotone" dataKey="count" stroke="#00c3ff" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
