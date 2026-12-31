import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { useSettingsContext } from './useSettingsContext';
import { profileService } from '../../services/profileService';
import {
  speakWithPreferredTts,
  previewTtsVoice,
  stopSpeech
} from '../../utils/ttsVoice';

export function useSettings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const {
    settings,
    setLanguage,
    setTtsVoiceId,
    setTtsMode,
    setAiVoiceId,
    toggleSetting
  } = useSettingsContext();

  const [availableVoices, setAvailableVoices] = useState([]);
  const [previewingVoiceId, setPreviewingVoiceId] = useState(null);
  const [exportingData, setExportingData] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [voiceFilter, setVoiceFilter] = useState('en');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      setAvailableVoices(voices);
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      stopSpeech();
    };
  }, []);

  const filteredVoices = useMemo(() => {
    if (!availableVoices || availableVoices.length === 0) return [];
    if (voiceFilter === 'all') return availableVoices;
    return availableVoices.filter((v) =>
      (v.lang || '').toLowerCase().replace('_', '-').startsWith(voiceFilter)
    );
  }, [availableVoices, voiceFilter]);

  const handleLanguageChange = (val) => setLanguage(val);
  const handleTtsVoiceChange = (voiceId) => setTtsVoiceId(voiceId);

  const handleTtsModeChange = (mode) => {
    setPreviewingVoiceId(null);
    setTtsMode(mode);
  };

  const handleAiVoiceChange = (voiceId) => setAiVoiceId(voiceId);

  const handlePreviewAiVoice = (voiceId) => {
    const key = `ai:${voiceId}`;
    if (previewingVoiceId === key) {
      stopSpeech();
      setPreviewingVoiceId(null);
      return;
    }
    speakWithPreferredTts(
      'Hello! This is a neural AI voice preview on MyLex.',
      {
        modeOverride: 'ai',
        voiceOverride: voiceId,
        onStart: () => setPreviewingVoiceId(key),
        onEnd: () => setPreviewingVoiceId(null),
        onError: () => setPreviewingVoiceId(null)
      }
    );
  };

  const handlePreviewVoice = (voice) => {
    const vId = voice.voiceURI || voice.name;
    if (previewingVoiceId === vId) {
      stopSpeech();
      setPreviewingVoiceId(null);
      return;
    }
    previewTtsVoice(voice, {
      onStart: () => setPreviewingVoiceId(vId),
      onEnd: () => setPreviewingVoiceId(null)
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/app/login');
  };

  const handleExportData = async () => {
    try {
      setExportingData(true);
      const data = await profileService.exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mylex-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting user data:', err);
      alert('Could not export your data right now. Please try again.');
    } finally {
      setExportingData(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setDeletingAccount(true);
      await profileService.deleteMyAccount();
      localStorage.removeItem('mylex_user');
      await logout();
      navigate('/app/login');
    } catch (err) {
      console.error('Error deleting account:', err);
      alert(err.response?.data?.detail || 'Could not delete account. Please contact support.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const openDeleteModal = () => {
    setDeleteConfirmText('');
    setShowDeleteModal(true);
  };

  return {
    user,
    navigate,
    settings,
    availableVoices,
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
    handleLogout,
    toggleSetting
  };
}
