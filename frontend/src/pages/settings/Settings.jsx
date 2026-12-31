import { FaCog, FaShieldAlt } from 'react-icons/fa';
import { useSettings } from '../../hooks/settings/useSettings';
import SettingsSectionCard from '../../components/settings/main/SettingsSectionCard';
import TtsVoiceSettingsCard from '../../components/settings/main/TtsVoiceSettingsCard';
import PrivacyDataCard from '../../components/settings/main/PrivacyDataCard';
import SettingsProfileSidebar from '../../components/settings/main/SettingsProfileSidebar';
import DeleteAccountModal from '../../components/settings/main/DeleteAccountModal';

export default function Settings() {
  const {
    user,
    navigate,
    settings,
    filteredVoices,
    voiceFilter,
    setVoiceFilter,
    previewingVoiceId,
    exportingData,
    deletingAccount,
    showDeleteModal,
    setShowDeleteModal,
    deleteConfirmText,
    setDeleteConfirmText,
    openDeleteModal,
    handleLanguageChange,
    handleTtsVoiceChange,
    handleTtsModeChange,
    handleAiVoiceChange,
    handlePreviewVoice,
    handlePreviewAiVoice,
    handleExportData,
    handleDeleteAccount,
    handleLogout
  } = useSettings();

  const sections = [
    {
      title: 'Preferences',
      icon: <FaCog />,
      items: [
        {
          label: 'AI Responses Language',
          desc: 'Set the target language for definitions and grammar',
          type: 'select',
          value: settings.language,
          action: handleLanguageChange
        }
      ]
    },
    {
      title: 'Legal',
      icon: <FaShieldAlt />,
      items: [
        { label: 'Privacy Policy', desc: 'Data controller details, GDPR legal basis, AI & voice handling', action: () => navigate('/privacy') },
        { label: 'Terms of Service & Fair Use', desc: 'Usage rules, subscription billing, refunds & Fair Use Policy', action: () => navigate('/terms') },
        { label: 'Cookies & Local Storage Policy', desc: 'Essential session cookies and saved browser preferences', action: () => navigate('/cookies') }
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 pb-20 pt-10">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00c3ff] to-[#0080ff] flex items-center justify-center text-black shadow-lg shadow-[#00c3ff]/20">
          <FaCog size={32} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">Settings</h1>
          <p className="text-[#a0a0a0] font-medium">Manage your app experience</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          {sections.map((section, idx) => (
            <SettingsSectionCard key={section.title} section={section} index={idx} />
          ))}

          <TtsVoiceSettingsCard
            settings={settings}
            voiceFilter={voiceFilter}
            setVoiceFilter={setVoiceFilter}
            filteredVoices={filteredVoices}
            previewingVoiceId={previewingVoiceId}
            onChangeTtsMode={handleTtsModeChange}
            onChangeAiVoice={handleAiVoiceChange}
            onChangeTtsVoice={handleTtsVoiceChange}
            onPreviewAiVoice={handlePreviewAiVoice}
            onPreviewVoice={handlePreviewVoice}
          />

          <PrivacyDataCard
            exportingData={exportingData}
            onExportData={handleExportData}
            onOpenDeleteModal={openDeleteModal}
          />
        </div>

        <SettingsProfileSidebar
          user={user}
          onViewProfile={() => navigate('/app/profile')}
          onLogout={handleLogout}
        />
      </div>

      <DeleteAccountModal
        open={showDeleteModal}
        confirmText={deleteConfirmText}
        onChangeConfirmText={setDeleteConfirmText}
        deletingAccount={deletingAccount}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
      />
    </div>
  );
}
