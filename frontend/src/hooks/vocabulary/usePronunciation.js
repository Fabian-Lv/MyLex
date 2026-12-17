import { useState, useEffect } from 'react';
import { API_URL } from '../../services/api';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import { selectBestVoice, speakWithPreferredTts } from '../../utils/ttsVoice';
import { useSettingsContext } from '../settings/useSettingsContext';

const SPEECH_CODE_MAP = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
  pt: 'pt-BR',
  ru: 'ru-RU',
  ja: 'ja-JP',
  ko: 'ko-KR',
  zh: 'zh-CN',
  auto: 'en-US'
};

const getSpeechCode = (lang) => SPEECH_CODE_MAP[lang] || 'en-US';

export function usePronunciation() {
  const [inputValue, setInputValue] = useState('');
  const [audioLang, setAudioLang] = useState('en');
  const [isPlaying, setIsPlaying] = useState(false);
  const { settings: { ttsMode } } = useSettingsContext();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  const handleVoice = () => {
    if (!inputValue.trim()) return;

    // Track pronunciation lookup for adaptive exercise target pool
    adaptiveAiService.logWordLookup({ word: inputValue.trim(), source: 'pronunciation' });

    setIsPlaying(true);

    if (ttsMode === 'ai') {
      speakWithPreferredTts(inputValue, {
        lang: getSpeechCode(audioLang),
        modeOverride: 'ai',
        onStart: () => setIsPlaying(true),
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      });
      return;
    }

    const utterance = new SpeechSynthesisUtterance(inputValue);
    const code = getSpeechCode(audioLang);
    utterance.lang = code;

    const voices = window.speechSynthesis.getVoices();
    const voice = selectBestVoice(voices, code);

    if (voice) {
      utterance.voice = voice;
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
      return;
    }

    // Fallback if no matching voices found
    const fallbackCode = audioLang === 'auto' ? 'en' : audioLang.split('-')[0];
    if (fallbackCode === 'en' || fallbackCode === 'es') {
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
      return;
    }

    // Server TTS fallback
    const url = `${API_URL}/api/vocabulary/tts?lang=${fallbackCode}&text=${encodeURIComponent(inputValue)}`;
    const audio = new Audio(url);
    audio.play().then(() => {
      audio.onended = () => setIsPlaying(false);
    }).catch((e) => {
      console.error('[TTS Debug] Fallback audio failed:', e);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance); // absolute last resort
    });
  };

  return {
    inputValue,
    setInputValue,
    audioLang,
    setAudioLang,
    isPlaying,
    handleVoice
  };
}
