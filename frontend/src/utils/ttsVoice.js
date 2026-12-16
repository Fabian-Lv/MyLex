import { adaptiveAiService } from '../services/adaptiveAiService';

export const TTS_VOICE_STORAGE_KEY = 'mylex_tts_voice';
export const TTS_MODE_STORAGE_KEY = 'mylex_tts_mode';
export const TTS_AI_VOICE_STORAGE_KEY = 'mylex_tts_ai_voice';
export const MAX_AI_TTS_TEXT_LENGTH = 1000;
export const MAX_AI_TTS_CACHE_ENTRIES = 100;

export const AI_TTS_VOICES = [
  { id: 'nova', name: 'Nova', label: 'Warm & Expressive (Female)', gender: 'female' },
  { id: 'shimmer', name: 'Shimmer', label: 'Clear & Bright (Female)', gender: 'female' },
  { id: 'alloy', name: 'Alloy', label: 'Balanced & Neutral', gender: 'female' },
  { id: 'fable', name: 'Fable', label: 'British Storytelling', gender: 'male' },
  { id: 'echo', name: 'Echo', label: 'Smooth & Natural (Male)', gender: 'male' },
  { id: 'onyx', name: 'Onyx', label: 'Deep & Authoritative (Male)', gender: 'male' },
];

let activeAiAudio = null;
const aiTtsAudioCache = new Map();
const inFlightTtsRequests = new Map();

function getCachedAiAudio(cacheKey) {
  const cached = aiTtsAudioCache.get(cacheKey);
  if (!cached) return undefined;
  aiTtsAudioCache.delete(cacheKey);
  aiTtsAudioCache.set(cacheKey, cached);
  return cached;
}

function setCachedAiAudio(cacheKey, audioSrc) {
  if (aiTtsAudioCache.has(cacheKey)) {
    aiTtsAudioCache.delete(cacheKey);
  } else if (aiTtsAudioCache.size >= MAX_AI_TTS_CACHE_ENTRIES) {
    const oldestKey = aiTtsAudioCache.keys().next().value;
    if (oldestKey !== undefined) {
      aiTtsAudioCache.delete(oldestKey);
    }
  }
  aiTtsAudioCache.set(cacheKey, audioSrc);
}

export function getPreferredTtsVoiceId() {
  if (typeof localStorage === 'undefined') return 'auto';
  return localStorage.getItem(TTS_VOICE_STORAGE_KEY) || 'auto';
}

export function setPreferredTtsVoiceId(voiceId) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(TTS_VOICE_STORAGE_KEY, voiceId || 'auto');
}

export function getPreferredTtsMode() {
  if (typeof localStorage === 'undefined') return 'browser';
  const mode = localStorage.getItem(TTS_MODE_STORAGE_KEY);
  return mode === 'ai' ? 'ai' : 'browser';
}

export function setPreferredTtsMode(mode) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(TTS_MODE_STORAGE_KEY, mode === 'ai' ? 'ai' : 'browser');
}

export function getPreferredAiVoice() {
  if (typeof localStorage === 'undefined') return 'nova';
  return localStorage.getItem(TTS_AI_VOICE_STORAGE_KEY) || 'nova';
}

export function setPreferredAiVoice(voiceId) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(TTS_AI_VOICE_STORAGE_KEY, voiceId || 'nova');
}

export function pickRandomAiVoice(voiceGender = null) {
  const normalizedGender = voiceGender ? String(voiceGender).toLowerCase() : null;
  const pool = normalizedGender
    ? AI_TTS_VOICES.filter((v) => v.gender === normalizedGender)
    : [];
  const candidates = pool.length > 0 ? pool : AI_TTS_VOICES;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  return chosen.id;
}

export function selectBestVoice(voices, targetLangCode = 'en-US', voiceGender = null) {
  if (!voices || voices.length === 0) return null;

  const normalizedTarget = (targetLangCode || 'en-US').replace('_', '-').toLowerCase();
  const targetBase = normalizedTarget.split('-')[0];

  const matchingVoices = voices.filter((v) => {
    const vLang = (v.lang || '').replace('_', '-').toLowerCase();
    return vLang === normalizedTarget || vLang.startsWith(`${targetBase}-`) || vLang === targetBase;
  });

  if (voiceGender && matchingVoices.length > 0) {
    const g = voiceGender.toLowerCase();
    const femaleRx = /female|woman|hazel|libby|sonia|susan|samantha|victoria|kate|emma|amy|zira|aria|jenny/i;
    const maleRx = /\bmale\b|man|george|ryan|daniel|arthur|oliver|david|mark|guy|brian|chris/i;
    const genderRx = g === 'female' ? femaleRx : g === 'male' ? maleRx : null;
    if (genderRx) {
      const genderMatch = matchingVoices.find((v) => genderRx.test(v.name || ''));
      if (genderMatch) return genderMatch;
    }
  }

  const preferredId = getPreferredTtsVoiceId();
  if (preferredId && preferredId !== 'auto') {
    const chosen = voices.find(
      (v) => v.voiceURI === preferredId || v.name === preferredId
    );
    if (chosen) {
      const chosenBase = (chosen.lang || '').replace('_', '-').toLowerCase().split('-')[0];
      if (!targetBase || chosenBase === targetBase || targetBase === 'auto') {
        return chosen;
      }
    }
  }

  if (matchingVoices.length === 0) return null;

  return (
    matchingVoices.find((v) => v.name.includes('Google') || v.name.includes('Natural')) ||
    matchingVoices.find((v) => v.lang.replace('_', '-').toLowerCase() === 'en-gb') ||
    matchingVoices[0]
  );
}

export function stopSpeech() {
  if (activeAiAudio) {
    try {
      activeAiAudio.pause();
      activeAiAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAiAudio = null;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function pauseOrResumeAiAudio() {
  if (!activeAiAudio) return null;
  if (activeAiAudio.paused) {
    activeAiAudio.play().catch(() => {});
    return false; // not paused
  }
  activeAiAudio.pause();
  return true; // paused
}

export async function speakWithPreferredTts(
  text,
  {
    lang = 'en-GB',
    modeOverride = null,
    voiceOverride = null,
    voiceGender = null,
    allowBrowserFallback = true,
    onStart,
    onEnd,
    onError,
  } = {}
) {
  const trimmedText = typeof text === 'string' ? text.trim() : String(text || '').trim();
  if (!trimmedText) return;
  stopSpeech();

  const effectiveMode = modeOverride || getPreferredTtsMode();
  const canUseAiForLength = trimmedText.length <= MAX_AI_TTS_TEXT_LENGTH || !allowBrowserFallback;

  if (effectiveMode === 'ai' && canUseAiForLength) {
    try {
      const aiText = trimmedText.slice(0, MAX_AI_TTS_TEXT_LENGTH);
      let aiVoice = voiceOverride || getPreferredAiVoice();
      let voiceObj = AI_TTS_VOICES.find((v) => v.id === aiVoice) || AI_TTS_VOICES[0];
      if (!voiceOverride && voiceGender && voiceObj.gender !== voiceGender) {
        const matched = AI_TTS_VOICES.find((v) => v.gender === voiceGender);
        if (matched) {
          voiceObj = matched;
          aiVoice = matched.id;
        }
      }

      const effectiveGender = voiceGender || voiceObj.gender;
      const cacheKey = `${aiVoice}:${effectiveGender}:${aiText}`;
      let audioSrc = getCachedAiAudio(cacheKey);

      if (!audioSrc) {
        let reqPromise = inFlightTtsRequests.get(cacheKey);
        if (!reqPromise) {
          reqPromise = adaptiveAiService
            .synthesizeNeuralSpeech({
              text: aiText,
              voiceGender: effectiveGender,
              voicePersonality: 'warm',
              voice: aiVoice,
            })
            .finally(() => {
              inFlightTtsRequests.delete(cacheKey);
            });
          inFlightTtsRequests.set(cacheKey, reqPromise);
        }
        const res = await reqPromise;
        if (res?.audio_b64) {
          audioSrc = `data:${res.mime_type || 'audio/mp3'};base64,${res.audio_b64}`;
          setCachedAiAudio(cacheKey, audioSrc);
        }
      }

      if (audioSrc) {
        const audio = new Audio(audioSrc);
        activeAiAudio = audio;
        audio.onplay = () => onStart && onStart();
        audio.onended = () => {
          if (activeAiAudio === audio) activeAiAudio = null;
          onEnd && onEnd();
        };
        audio.onerror = () => {
          if (activeAiAudio === audio) activeAiAudio = null;
          onEnd && onEnd();
        };
        await audio.play();
        return;
      }

      if (!allowBrowserFallback) {
        onEnd && onEnd();
        return;
      }
    } catch (err) {
      if (onError) onError(err);
      if (!allowBrowserFallback) {
        onEnd && onEnd();
        return;
      }
      // Fall back to browser speech if AI TTS fails or quota exceeded
    }
  }

  if (typeof window === 'undefined' || !window.speechSynthesis) {
    onEnd && onEnd();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const chosen = selectBestVoice(voices, lang, voiceGender);
  if (chosen) utterance.voice = chosen;
  utterance.lang = chosen?.lang || lang;
  utterance.rate = 0.95;

  utterance.onstart = () => onStart && onStart();
  utterance.onend = () => onEnd && onEnd();
  utterance.onerror = () => onEnd && onEnd();

  window.speechSynthesis.speak(utterance);
}

export function previewTtsVoice(voice, { onStart, onEnd } = {}) {
  if (typeof window === 'undefined' || !window.speechSynthesis || !voice) return;
  stopSpeech();

  const langBase = (voice.lang || 'en').replace('_', '-').toLowerCase().split('-')[0];
  const sampleByLang = {
    es: 'Hola, esta es una muestra de pronunciación en MyLex.',
    fr: 'Bonjour, ceci est un exemple de prononciation sur MyLex.',
    de: 'Hallo, dies ist eine Sprachprobe in MyLex.',
    it: 'Ciao, questo è un esempio di pronuncia su MyLex.',
    pt: 'Olá, esta é uma amostra de voz no MyLex.',
  };
  const sampleText =
    sampleByLang[langBase] ||
    'Hello, this is a clear sample of how I pronounce English vocabulary and grammar examples.';

  const utterance = new SpeechSynthesisUtterance(sampleText);
  utterance.voice = voice;
  utterance.lang = voice.lang || 'en-US';
  utterance.rate = 0.95;

  utterance.onstart = () => onStart && onStart(voice);
  utterance.onend = () => onEnd && onEnd();
  utterance.onerror = () => onEnd && onEnd();

  window.speechSynthesis.speak(utterance);
}
