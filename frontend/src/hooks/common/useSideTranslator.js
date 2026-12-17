import { useState } from 'react';
import { aiService } from '../../services/aiService';

export function useSideTranslator() {
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await aiService.translate({
        text: sourceText,
        source: sourceLang,
        target: targetLang
      });

      if (data.status) {
        setTranslatedText(data.translation);
      } else {
        setError(data.message || 'Translation failed');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Translation error');
    } finally {
      setLoading(false);
    }
  };

  const swapLanguages = () => {
    if (sourceLang === 'auto') return;
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);

    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText('');
    }
  };

  return {
    sourceText,
    setSourceText,
    translatedText,
    sourceLang,
    setSourceLang,
    targetLang,
    setTargetLang,
    loading,
    error,
    handleTranslate,
    swapLanguages
  };
}
