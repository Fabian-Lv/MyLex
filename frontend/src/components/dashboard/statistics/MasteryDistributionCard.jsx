import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { motion } from 'framer-motion';

const COLORS = ['#00c3ff', '#0080ff', '#ffffff', '#0040ff', '#a0a0a0'];

export default function MasteryDistributionCard({ randomData }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-[#0e0c1d]/60 backdrop-blur-xl border border-[#00c3ff]/20 rounded-[30px] p-6 shadow-xl flex flex-col items-center"
    >
      <h2 className="text-lg font-bold mb-6 w-full text-left">Mastery Distribution</h2>
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={randomData}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {randomData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: '#0e0c1d', border: '1px solid #00c3ff30', borderRadius: '12px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 w-full text-[11px] font-bold uppercase tracking-wider">
        {randomData.map((d, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
            <span className="text-[#a0a0a0]">{d.name}:</span>
            <span className="text-white">{d.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
