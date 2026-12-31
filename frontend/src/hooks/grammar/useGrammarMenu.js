import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGrammar } from './useGrammar';
import { useAuth } from '../auth/useAuth';
import { adaptiveAiService } from '../../services/adaptiveAiService';

export function useGrammarMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const grammar = useGrammar();
  const { user } = useAuth();

  const {
    selectedLanguage,
    setSelectedLanguage,
    selectedTopicIds,
    setSelectedTopicIds,
    selectedListIds,
    selectedMode,
    setSelectedMode
  } = grammar;

  useEffect(() => {
    const preselectedTopicId = location.state?.preselectedTopicId;
    if (preselectedTopicId) {
      setSelectedTopicIds([preselectedTopicId]);
      if (location.state?.selectedLanguage) {
        setSelectedLanguage(location.state.selectedLanguage);
      }
      if (location.state?.selectedMode) {
        setSelectedMode(location.state.selectedMode);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const aiLimit =
    user?.subscription_tier === 'premium'
      ? 'Unlimited'
      : user?.subscription_tier === 'pro'
      ? '50/day'
      : '10/day';

  const [menuTab, setMenuTab] = useState('setup');
  const [errorLogs, setErrorLogs] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  const loadGrammarErrors = useCallback(async () => {
    try {
      setLoadingErrors(true);
      const logs = await adaptiveAiService.getErrorLogs('grammar_practice', 50);
      setErrorLogs(logs || []);
    } catch (err) {
      console.error('Failed to load grammar practice error logs:', err);
    } finally {
      setLoadingErrors(false);
    }
  }, []);

  useEffect(() => {
    loadGrammarErrors();
  }, [loadGrammarErrors]);

  const handleStart = useCallback(() => {
    if (selectedTopicIds.length === 0) return;
    navigate('/app/grammar/practice', {
      state: {
        selectedListIds: selectedListIds || [],
        selectedTopicIds,
        selectedLanguage,
        selectedMode
      }
    });
  }, [navigate, selectedListIds, selectedTopicIds, selectedLanguage, selectedMode]);

  return {
    ...grammar,
    navigate,
    aiLimit,
    menuTab,
    setMenuTab,
    errorLogs,
    loadingErrors,
    loadGrammarErrors,
    handleStart
  };
}
