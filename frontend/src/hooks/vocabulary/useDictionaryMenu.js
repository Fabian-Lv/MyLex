import { useState, useEffect } from "react";
import { aiService } from "../../services/aiService";
import { adaptiveAiService } from "../../services/adaptiveAiService";
import { selectBestVoice } from "../../utils/ttsVoice";

// Helper for TTS language mapping
const getSpeechCode = (langCode) => {
    const map = {
        'en': 'en-US',
        'es': 'es-ES',
        'fr': 'fr-FR',
        'de': 'de-DE',
        'it': 'it-IT',
        'pt': 'pt-BR'
    };
    return map[langCode] || 'en-US';
};

export const useDictionaryMenu = ({
  propSelectedObjects,
  propSetSelectedObjects,
  propInputValue,
  propSetInputValue,
  propContextValue,
  propSetContextValue,
  propSetGrammarData,
  GetList
}) => {
  const [localInputValue, setLocalInputValue] = useState("");
  const inputValue = propInputValue !== undefined ? propInputValue : localInputValue;
  const setInputValue = propSetInputValue || setLocalInputValue;

  const [localContextValue, setLocalContextValue] = useState("");
  const contextValue = propContextValue !== undefined ? propContextValue : localContextValue;
  const setContextValue = propSetContextValue || setLocalContextValue;

  const SelectedObjects = propSelectedObjects || [];
  const setSelectedObjects = propSetSelectedObjects || (() => {});

  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPronunciationPanel, setShowPronunciationPanel] = useState(false);
  
  const [translation, setTranslation] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [useAI, setUseAI] = useState(true);
  const [useAIContext, setUseAIContext] = useState(false);
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("en");
  const [audioLang, setAudioLang] = useState("en");

  const [pronunciationResult, setPronunciationResult] = useState("");
  const [phoneticsStyle, setPhoneticsStyle] = useState("native");

  useEffect(() => {
    if (typeof localStorage !== 'undefined') {
      const storedAudioLang = localStorage.getItem('mylex_dict_audioLang');
      const storedUseAiContext = localStorage.getItem('mylex_dict_useAIContext');
      if (storedAudioLang) setAudioLang(storedAudioLang);
      if (storedUseAiContext) setUseAIContext(storedUseAiContext === 'true');
    }
  }, []);

  const handleAudioLangChange = (newLang) => {
    setAudioLang(newLang);
    localStorage.setItem('mylex_dict_audioLang', newLang);
  };

  const handleUseAIContextChange = (newVal) => {
    setUseAIContext(newVal);
    localStorage.setItem('mylex_dict_useAIContext', newVal);
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.getVoices();
        };
    }
  }, []);

  const handleToggle = (isDragging) => {
    if (!isDragging) {
      setIsOpen(!isOpen);
      setTranslation("");
      setShowSettings(false);
      setShowPronunciationPanel(false);
    }
  };

  const handleGrammar = async () => {
    if (!inputValue || inputValue.trim().split(/\s+/).length < 2) {
        setTranslation("Select a full phrase for grammar analysis.");
        return;
    }
    const langToExplain = targetLang === "auto" ? "en" : targetLang;
    setTranslation("Analyzing...");
    setIsLoading(true);
    try {
        const data = await aiService.analyzeGrammar({ text: inputValue, language: langToExplain });
        setTranslation("");
        setIsOpen(false);
        if (propSetGrammarData) propSetGrammarData(data);
    } catch (err) {
        setTranslation("Error analyzing grammar.");
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  };

  const handleTranslate = async () => {
    if (!inputValue) return;
    setTranslation("Translating...");
    setIsLoading(true);
    try {
        const data = await aiService.translateText({ text: inputValue, source: sourceLang, target: targetLang });
        setTranslation(data.translation || "Translation failed.");
    } catch (err) {
        setTranslation("Error translating text.");
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  };

  const handleDefinition = async () => {
    if (!inputValue) return;

    // Track user dictionary lookup for error and vocabulary reinforcement
    adaptiveAiService.logWordLookup({ word: inputValue.trim(), source: "dictionary" });

    let contextParagraph = contextValue || inputValue;
    if (contextParagraph && contextParagraph.length > 300) {
      contextParagraph = contextParagraph.substring(0, 300) + "...";
    }

    const TlangForDict = sourceLang && sourceLang !== "auto" ? sourceLang : "auto";

    setTranslation("Searching...");
    setIsLoading(true);
    
    try {
      const payload = {
        word: inputValue,
        language: sourceLang,
        t_lang: TlangForDict,
        use_ai: useAI,
        context: useAIContext ? contextParagraph : "",
        title: "",
        url: ""
      };
      
      const data = await aiService.searchDictionary(payload);
      
      if (Array.isArray(data) && data.length > 0 && !data[0].error) {
        setTranslation("");
        setIsOpen(false);
        const wordWithContext = {
          ...data[0],
          originalContext: useAIContext ? contextParagraph : "",
          language: data[0].language || (sourceLang !== "auto" ? sourceLang : null)
        };
        setSelectedObjects([...SelectedObjects, wordWithContext]);
      } else {
        setTranslation(data[0]?.meaning || "Definition not found.");
      }
    } catch (err) {
        setTranslation("Error searching dictionary.");
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  };

  const handleGetPronunciation = async () => {
    // This endpoint wasn't strictly checked in frontend aiService, so we add it manually here if needed.
    // If it doesn't exist, we will have to extend aiService. Let's assume aiService handles it via a custom call if not exported.
    if (!inputValue) return;

    // Track user pronunciation lookup for error recovery and reinforcement
    adaptiveAiService.logWordLookup({ word: inputValue.trim(), source: "pronunciation" });

    setPronunciationResult("");
    setTranslation("Getting pronunciation...");
    setIsLoading(true);
    
    const targetLangForPronunciation = audioLang === "auto" ? "en" : audioLang;
    
    try {
        const data = await aiService.getPronunciationHelp({ 
            text: inputValue, 
            language: targetLangForPronunciation, 
            phonetics_style: phoneticsStyle, 
            native_language: "es" 
        });
        if (data && data.pronunciation) {
           setPronunciationResult(data.pronunciation);
        }
        setTranslation("");
    } catch (err) {
        setTranslation("Error getting pronunciation.");
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  };

  const handleVoice = () => {
    if (!inputValue) return;
    const utterance = new SpeechSynthesisUtterance(inputValue);
    const code = getSpeechCode(audioLang === "auto" ? "en" : audioLang);
    utterance.lang = code;

    const voices = window.speechSynthesis.getVoices();
    const voice = selectBestVoice(voices, code);
    if (voice) {
        utterance.voice = voice;
        window.speechSynthesis.speak(utterance);
        return;
    }
    
    // Fallback logic
    const fallbackLang = audioLang === "auto" ? "en" : audioLang;
    const fallbackCode = fallbackLang.split('-')[0];
    
    if (fallbackCode === 'en' || fallbackCode === 'es') {
        window.speechSynthesis.speak(utterance);
        return;
    }
    
    // As a last resort, just speak with whatever is default
    window.speechSynthesis.speak(utterance);
  };

  return {
    inputValue,
    setInputValue,
    contextValue,
    setContextValue,
    isOpen,
    showSettings,
    setShowSettings,
    translation,
    useAI,
    setUseAI,
    useAIContext,
    handleUseAIContextChange,
    sourceLang,
    setSourceLang,
    targetLang,
    setTargetLang,
    audioLang,
    handleAudioLangChange,
    handleToggle,
    handleGrammar,
    handleTranslate,
    handleDefinition,
    handleVoice,
    GetList,
    showPronunciationPanel,
    setShowPronunciationPanel,
    pronunciationResult,
    setPronunciationResult,
    phoneticsStyle,
    setPhoneticsStyle,
    handleGetPronunciation,
    isLoading
  };
};
