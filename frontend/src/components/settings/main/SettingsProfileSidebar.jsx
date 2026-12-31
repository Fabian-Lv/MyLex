import { FaUser, FaSignOutAlt } from 'react-icons/fa';

export default function SettingsProfileSidebar({ user, onViewProfile, onLogout }) {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-[#00c3ff]/10 to-[#0080ff]/10 border border-[#00c3ff]/20 rounded-3xl p-6 text-center">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 overflow-hidden">
          {user?.avatar ? (
            <img src={user.avatar} className="w-full h-full object-cover" alt={user?.username || 'User avatar'} />
          ) : (
            <FaUser size={40} className="text-[#00c3ff]" />
          )}
        </div>
        <h3 className="text-white font-black">{user?.username || 'My Profile'}</h3>
        <p className="text-xs text-[#a0a0a0] mb-6">{user?.email}</p>
        <button
          onClick={onViewProfile}
          className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-bold hover:bg-white/10 transition-all"
        >
          View Profile
        </button>
      </div>

      <button
        onClick={onLogout}
        className="w-full p-4 rounded-3xl bg-white/5 border border-white/20 text-white flex items-center justify-center gap-3 font-black hover:bg-white hover:text-black transition-all shadow-lg hover:shadow-white/20"
      >
        <FaSignOutAlt /> LOG OUT
      </button>

      <div className="p-6 text-center">
        <p className="text-[10px] text-[#a0a0a0] uppercase tracking-widest font-black mb-2">MyLex App</p>
        <p className="text-[10px] text-[#a0a0a0]">Version 1.2.0 • 2026 Build</p>
      </div>
    </div>
  );
}
