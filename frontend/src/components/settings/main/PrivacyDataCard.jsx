import { motion } from 'framer-motion';
import { FaShieldAlt, FaDownload, FaTrashAlt } from 'react-icons/fa';

export default function PrivacyDataCard({
  exportingData,
  onExportData,
  onOpenDeleteModal
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-[#0e0c1d] border border-white/5 rounded-3xl overflow-hidden"
    >
      <div className="px-6 py-4 bg-white/5 border-b border-white/5 flex items-center gap-3">
        <span className="text-[#00c3ff]"><FaShieldAlt /></span>
        <div>
          <h3 className="font-bold text-white text-sm uppercase tracking-widest">Data &amp; Account Privacy</h3>
          <p className="text-[11px] text-[#a0a0a0]">Exercise your data portability and erasure rights directly</p>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#071320]/60 border border-white/5">
          <div>
            <h4 className="text-white font-bold text-sm">Export My Data</h4>
            <p className="text-xs text-[#a0a0a0]">
              Download your profile, lists, vocabulary, stats, and error logs in JSON.
            </p>
          </div>
          <button
            type="button"
            disabled={exportingData}
            onClick={onExportData}
            className="px-4 py-2.5 rounded-xl bg-[#00c3ff]/15 border border-[#00c3ff]/40 text-[#00c3ff] hover:bg-[#00c3ff]/25 text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <FaDownload />
            <span>{exportingData ? 'Exporting...' : 'Download JSON'}</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-rose-950/20 border border-rose-500/25">
          <div>
            <h4 className="text-rose-200 font-bold text-sm">Delete Account Permanently</h4>
            <p className="text-xs text-rose-300/75">
              Erase your account, active subscription, lists, and all learning data permanently.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDeleteModal}
            className="px-4 py-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500 hover:text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shrink-0 transition-all"
          >
            <FaTrashAlt />
            <span>Delete Account</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
