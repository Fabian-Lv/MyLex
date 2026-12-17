import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { roadmapService } from '../../services/roadmapService';
import { adaptiveAiService } from '../../services/adaptiveAiService';

export function useGrammarTopic() {
  const { slug } = useParams();

  const [activeTab, setActiveTab] = useState('theory'); // 'theory' | 'study' | 'practice' | 'errors'
  const [loading, setLoading] = useState(true);
  const [theory, setTheory] = useState(null);

  // Study Mode State
  const [studyStarted, setStudyStarted] = useState(false);
  const [studyQuestions, setStudyQuestions] = useState([]);
  const [studyAnswers, setStudyAnswers] = useState({});
  const [studyIndex, setStudyIndex] = useState(0);

  // Practice Mode State
  const [practiceStarted, setPracticeStarted] = useState(false);
  const [practiceQuestions, setPracticeQuestions] = useState([]);
  const [practiceAnswers, setPracticeAnswers] = useState({});
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceSubmitting, setPracticeSubmitting] = useState(false);
  const [practiceResult, setPracticeResult] = useState(null);
  const [resultReviewIndex, setResultReviewIndex] = useState(0);

  // Topic Error Logs State
  const [topicErrors, setTopicErrors] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);

  const loadTopicData = async () => {
    try {
      setLoading(true);
      const data = await roadmapService.getTopicTheory(slug);
      setTheory(data);
    } catch (err) {
      console.error('Failed to load topic theory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setStudyStarted(false);
    setStudyQuestions([]);
    setPracticeStarted(false);
    setPracticeQuestions([]);
    setPracticeResult(null);
    loadTopicData();
  }, [slug]);

  const loadStudyExercises = async () => {
    try {
      setLoading(true);
      setStudyAnswers({});
      setStudyIndex(0);
      const res = await roadmapService.getStudyExercises(slug, 10);
      setStudyQuestions(res.questions || []);
      setStudyStarted(true);
    } catch (err) {
      console.error('Failed to load study exercises:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPracticeExercises = async (errorsOnly = false) => {
    try {
      setLoading(true);
      setPracticeResult(null);
      setPracticeAnswers({});
      setPracticeIndex(0);
      setResultReviewIndex(0);
      const res = await roadmapService.getAdaptivePractice(slug, 10, errorsOnly);
      setPracticeQuestions(res.questions || []);
      setPracticeStarted(true);
    } catch (err) {
      console.error('Failed to load practice exercises:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadTopicErrors = async () => {
    try {
      setLoadingErrors(true);
      const logs = await adaptiveAiService.getErrorLogs('grammar_roadmap', 50);
      setTopicErrors((logs || []).filter((l) => l.error_category === slug));
    } catch (err) {
      console.error('Failed to load topic errors:', err);
    } finally {
      setLoadingErrors(false);
    }
  };

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    if (tab === 'errors') {
      loadTopicErrors();
    }
  };

  const handleSubmitPractice = async () => {
    const formatted = Object.entries(practiceAnswers)
      .filter(([, val]) => String(val || '').trim() !== '')
      .map(([qId, val]) => ({
        question_id: parseInt(qId),
        user_answer: val
      }));

    const minRequired = Math.min(5, practiceQuestions.length);
    if (formatted.length < minRequired) return;

    try {
      setPracticeSubmitting(true);
      const res = await roadmapService.submitPractice(slug, formatted);
      setPracticeResult(res);
      setResultReviewIndex(0);
    } catch (err) {
      console.error('Failed to submit practice:', err);
    } finally {
      setPracticeSubmitting(false);
    }
  };

  const currentStudyQ = studyQuestions[studyIndex];
  const currentPracticeQ = practiceQuestions[practiceIndex];

  return {
    slug,
    activeTab,
    setActiveTab,
    loading,
    theory,
    studyStarted,
    studyQuestions,
    studyAnswers,
    setStudyAnswers,
    studyIndex,
    setStudyIndex,
    practiceStarted,
    practiceQuestions,
    practiceAnswers,
    setPracticeAnswers,
    practiceIndex,
    setPracticeIndex,
    practiceSubmitting,
    practiceResult,
    resultReviewIndex,
    setResultReviewIndex,
    topicErrors,
    loadingErrors,
    loadStudyExercises,
    loadPracticeExercises,
    loadTopicErrors,
    handleTabSwitch,
    handleSubmitPractice,
    currentStudyQ,
    currentPracticeQ
  };
}
