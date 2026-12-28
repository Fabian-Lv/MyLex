import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { resolveApiUrl } from '../../services/api';
import { examService } from '../../services/examService';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import { useAuth } from '../auth/useAuth';
import {
  AI_TTS_VOICES,
  pickRandomAiVoice,
  speakWithPreferredTts,
  stopSpeech,
} from '../../utils/ttsVoice';

export function useSpeakingExercise() {
  const { part } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const partNumber = parseInt(part || '1');

  const [exerciseId, setExerciseId] = useState(null);
  const [hasStarted, setHasStarted] = useState(partNumber < 3);
  const [hasChosenStarter, setHasChosenStarter] = useState(partNumber < 3);
  const ttsMode = 'ai';
  const [openingTurn, setOpeningTurn] = useState(null);
  const [coveredOptions, setCoveredOptions] = useState([]);
  const [debatePhase, setDebatePhase] = useState('discussion'); // 'discussion' | 'decision'
  const [isExerciseCompleted, setIsExerciseCompleted] = useState(false);
  const [sessionGrammarErrors, setSessionGrammarErrors] = useState([]);
  const [sessionPronunciationTips, setSessionPronunciationTips] = useState([]);
  const [decisionQuestion, setDecisionQuestion] = useState('');
  const [partnerAudioUrl, setPartnerAudioUrl] = useState(null);
  const [partnerVoiceGender, setPartnerVoiceGender] = useState(null);
  const [partnerAiVoice, setPartnerAiVoice] = useState(null);
  const [isPartnerSpeaking, setIsPartnerSpeaking] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [images, setImages] = useState({ image1: null, image2: null });
  const [options, setOptions] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [transcription, setTranscription] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [viewMode, setViewMode] = useState('practice'); // 'practice' | 'errors'
  const [errorLogs, setErrorLogs] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  const [chatHistory, setChatHistory] = useState([]);
  const [partnerLoading, setPartnerLoading] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const partnerAudioRef = useRef(null);

  const loadSpeakingErrors = async () => {
    try {
      setLoadingErrors(true);
      if (partNumber >= 3) {
        const [p3, p4] = await Promise.all([
          adaptiveAiService.getErrorLogs('speaking_part3', 50),
          adaptiveAiService.getErrorLogs('speaking_part4', 50),
        ]);
        const merged = [...(p3 || []), ...(p4 || [])].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setErrorLogs(merged);
      } else {
        const logs = await adaptiveAiService.getErrorLogs(`speaking_part${partNumber}`, 50);
        setErrorLogs(logs || []);
      }
    } catch (err) {
      console.error('Failed to load speaking errors:', err);
    } finally {
      setLoadingErrors(false);
    }
  };

  const stopPartnerAudio = () => {
    if (partnerAudioRef.current) {
      partnerAudioRef.current.pause();
      partnerAudioRef.current = null;
    }
    stopSpeech();
    setIsPartnerSpeaking(false);
  };

  const playPartnerTurnAudio = (textToSpeak, staticAudioUrl = null) => {
    if (!textToSpeak && !staticAudioUrl) return;
    stopPartnerAudio();

    const playAiTts = () => {
      if (!textToSpeak) {
        setIsPartnerSpeaking(false);
        return;
      }
      speakWithPreferredTts(textToSpeak, {
        lang: 'en-GB',
        modeOverride: ttsMode,
        voiceOverride: partnerAiVoice,
        voiceGender: partnerVoiceGender,
        allowBrowserFallback: false,
        onStart: () => setIsPartnerSpeaking(true),
        onEnd: () => setIsPartnerSpeaking(false),
        onError: () => setIsPartnerSpeaking(false),
      });
    };

    if (staticAudioUrl) {
      const resolvedUrl = resolveApiUrl(staticAudioUrl);
      const audio = new Audio(resolvedUrl);
      partnerAudioRef.current = audio;
      audio.onplay = () => setIsPartnerSpeaking(true);
      audio.onended = () => {
        partnerAudioRef.current = null;
        setIsPartnerSpeaking(false);
      };
      audio.onerror = () => {
        partnerAudioRef.current = null;
        playAiTts();
      };
      audio.play().catch(() => {
        partnerAudioRef.current = null;
        playAiTts();
      });
      return;
    }

    playAiTts();
  };

  const setupExercise = async (p) => {
    stopPartnerAudio();
    setHasStarted(p < 3);
    setHasChosenStarter(p < 3);
    setOpeningTurn(null);
    setCoveredOptions([]);
    setDebatePhase('discussion');
    setIsExerciseCompleted(false);
    setSessionGrammarErrors([]);
    setSessionPronunciationTips([]);
    setDecisionQuestion('');
    setPartnerAudioUrl(null);
    setPartnerVoiceGender(null);
    setPartnerAiVoice(null);
    setAnalysis(null);
    setAudioBlob(null);
    setAudioUrl(null);
    setTranscription('');
    setChatHistory([]);
    setImages({ image1: null, image2: null });
    setOptions([]);

    try {
      const data = await examService.getSpeakingPrompt(p);
      setExerciseId(data.exercise_id || null);
      setPartnerAudioUrl(data.partner_audio_url || null);
      const selectedVoice =
        p >= 3
          ? data.voice || pickRandomAiVoice(data.voice_gender)
          : null;
      setPartnerAiVoice(selectedVoice);
      setPartnerVoiceGender(
        data.voice_gender ||
          AI_TTS_VOICES.find((v) => v.id === selectedVoice)?.gender ||
          null
      );
      setDecisionQuestion(
        data.decision_question ||
          'Now you have about a minute to decide which idea(s) would be the most effective or popular.'
      );
      setPrompt(data.prompt || '');
      if (p === 2) {
        setImages({
          image1: data.image1_url || null,
          image2: data.image2_url || null,
        });
      }
      if (data.options?.length) {
        setOptions(data.options);
      }
      if (p >= 3 && data.discussion_q?.length) {
        setOpeningTurn({
          speaker: 'Partner (AI Candidate)',
          text: data.discussion_q[0],
          audioUrl: data.partner_audio_url || null,
        });
      }
    } catch (err) {
      console.error('Failed to load speaking prompt from bank:', err);
    }
  };

  useEffect(() => {
    setupExercise(partNumber);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopPartnerAudio();
    };
  }, [partNumber]);

  const handleStartDebate = () => {
    setHasStarted(true);
  };

  const handlePartnerSpeaksFirst = () => {
    setHasChosenStarter(true);
    if (openingTurn) {
      setChatHistory([openingTurn]);
      const lowerText = (openingTurn.text || '').toLowerCase();
      const matched = options.filter((opt) => lowerText.includes(opt.toLowerCase()));
      if (matched.length > 0) {
        setCoveredOptions((prev) => Array.from(new Set([...prev, ...matched])));
      }
      playPartnerTurnAudio(openingTurn.text, openingTurn.audioUrl || partnerAudioUrl);
    }
  };

  const handleUserSpeaksFirst = () => {
    setHasChosenStarter(true);
  };

  const startRecording = async () => {
    try {
      audioChunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Error starting audio recording:', err);
      alert('Could not access microphone. Please grant browser microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const advanceToDecisionPhase = () => {
    if (debatePhase === 'decision') return;
    const dq =
      decisionQuestion ||
      'Now you have about a minute to decide which idea(s) would be the most effective or popular.';
    setDebatePhase('decision');
    setChatHistory((prev) => [
      ...prev,
      { speaker: 'Partner (AI Candidate)', text: dq, audioUrl: null },
    ]);
    playPartnerTurnAudio(dq, null);
  };

  const handleTranscribeAndEvaluate = async () => {
    if (!audioBlob) return;
    try {
      setTranscribing(true);
      const transRes = await examService.transcribeAudio(audioBlob);
      const text = transRes.text || '';
      setTranscription(text);
      setTranscribing(false);

      if (partNumber >= 3) {
        const updated = [...chatHistory, { speaker: 'You', text }];
        setChatHistory(updated);

        const maxDiscussionMessages = (options.length || 5) + 1;
        if (debatePhase === 'discussion' && updated.length >= maxDiscussionMessages) {
          advanceToDecisionPhase();
        } else if (debatePhase === 'discussion') {
          setPartnerLoading(true);
          const pRes = await examService.getPartnerTurn({
            topic: prompt,
            options,
            discussed_options: coveredOptions,
            is_final_turn: updated.length + 1 >= maxDiscussionMessages,
            conversation_history: updated.map(({ speaker, text: msgText }) => ({
              speaker: String(speaker || ''),
              text: String(msgText || ''),
            })),
          });
          const nextHistory = [
            ...updated,
            { speaker: 'Partner (AI Candidate)', text: pRes.partner_response },
          ];
          setChatHistory(nextHistory);
          if (Array.isArray(pRes.covered_options) && pRes.covered_options.length > 0) {
            setCoveredOptions((prev) =>
              Array.from(new Set([...prev, ...pRes.covered_options]))
            );
          }
          setPartnerLoading(false);
          playPartnerTurnAudio(pRes.partner_response, null);
          if (nextHistory.length >= maxDiscussionMessages) {
            setDebatePhase('decision');
          }
        }
      }

      setEvaluating(true);
      const anaRes = await examService.analyzeSpeaking({
        exercise_id: exerciseId,
        part: partNumber,
        prompt: debatePhase === 'decision' && decisionQuestion ? decisionQuestion : prompt,
        transcription: text
      });
      setAnalysis(anaRes);
      if (Array.isArray(anaRes?.grammar_feedback) && anaRes.grammar_feedback.length > 0) {
        setSessionGrammarErrors((prev) => [...prev, ...anaRes.grammar_feedback]);
      }
      if (Array.isArray(anaRes?.pronunciation_tips) && anaRes.pronunciation_tips.length > 0) {
        setSessionPronunciationTips((prev) => [...prev, ...anaRes.pronunciation_tips]);
      }
      if (partNumber >= 3 && debatePhase === 'decision') {
        setIsExerciseCompleted(true);
      }
    } catch (err) {
      console.error('Failed to transcribe or analyze:', err);
    } finally {
      setTranscribing(false);
      setEvaluating(false);
    }
  };

  const playTTS = (word) => {
    if (partNumber >= 3) {
      speakWithPreferredTts(word, {
        lang: 'en-GB',
        modeOverride: ttsMode,
        voiceOverride: partnerAiVoice,
        voiceGender: partnerVoiceGender,
        allowBrowserFallback: false,
      });
      return;
    }
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-GB';
    window.speechSynthesis.speak(utterance);
  };

  return {
    navigate,
    user,
    partNumber,
    hasStarted,
    hasChosenStarter,
    coveredOptions,
    debatePhase,
    isExerciseCompleted,
    sessionGrammarErrors,
    sessionPronunciationTips,
    isPartnerSpeaking,
    prompt,
    decisionQuestion,
    images,
    options,
    isRecording,
    recordingSeconds,
    audioBlob,
    audioUrl,
    transcription,
    transcribing,
    evaluating,
    analysis,
    viewMode,
    setViewMode,
    errorLogs,
    loadingErrors,
    chatHistory,
    partnerLoading,
    loadSpeakingErrors,
    playPartnerTurnAudio,
    stopPartnerAudio,
    setupExercise,
    handleStartDebate,
    handlePartnerSpeaksFirst,
    handleUserSpeaksFirst,
    startRecording,
    stopRecording,
    advanceToDecisionPhase,
    handleTranscribeAndEvaluate,
    playTTS
  };
}
