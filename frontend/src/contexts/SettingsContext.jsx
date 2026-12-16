import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/auth/useAuth';
import { profileService } from '../services/profileService';
import {
  getPreferredTtsVoiceId,
  setPreferredTtsVoiceId,
  getPreferredTtsMode,
  setPreferredTtsMode,
  getPreferredAiVoice,
  setPreferredAiVoice,
  stopSpeech,
} from '../utils/ttsVoice';

export const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const { user } = useAuth();
  const [settings, setSettings] = useState(() => ({
    notifications: true,
    darkMode: true,
    language: localStorage.getItem('ai_language') || 'en',
    privacy: 'Friends Only',
    ttsVoiceId: getPreferredTtsVoiceId(),
    ttsMode: getPreferredTtsMode(),
    aiVoiceId: getPreferredAiVoice(),
  }));

  const refreshSettings = useCallback(async () => {
    if (!user) return;
    try {
      const profile = await profileService.getMyProfile();
      if (profile) {
        const lang = profile.ai_language || 'en';
        setSettings((prev) => ({ ...prev, language: lang }));
        localStorage.setItem('ai_language', lang);
      }
    } catch (err) {
      console.error('Error fetching profile settings', err);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    profileService.getMyProfile()
      .then((profile) => {
        if (!active || !profile) return;
        const lang = profile.ai_language || 'en';
        setSettings((prev) => ({ ...prev, language: lang }));
        localStorage.setItem('ai_language', lang);
      })
      .catch((err) => {
        console.error('Error fetching profile settings', err);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const setLanguage = useCallback(async (val) => {
    setSettings((prev) => ({ ...prev, language: val }));
    localStorage.setItem('ai_language', val);
    try {
      await profileService.updateProfile({ ai_language: val });
    } catch (err) {
      console.error('Error updating AI language', err);
    }
  }, []);

  const setTtsVoiceId = useCallback((voiceId) => {
    const next = voiceId || 'auto';
    setPreferredTtsVoiceId(next);
    setSettings((prev) => ({ ...prev, ttsVoiceId: next }));
  }, []);

  const setTtsMode = useCallback((mode) => {
    const next = mode === 'ai' ? 'ai' : 'browser';
    stopSpeech();
    setPreferredTtsMode(next);
    setSettings((prev) => ({ ...prev, ttsMode: next }));
  }, []);

  const setAiVoiceId = useCallback((voiceId) => {
    const next = voiceId || 'nova';
    setPreferredAiVoice(next);
    setSettings((prev) => ({ ...prev, aiVoiceId: next }));
  }, []);

  const toggleSetting = useCallback((key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        refreshSettings,
        setLanguage,
        setTtsVoiceId,
        setTtsMode,
        setAiVoiceId,
        toggleSetting,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};
