import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useTextHighlighter from '../common/useTextHighlighter';
import { examService } from '../../services/examService';
import { adaptiveAiService } from '../../services/adaptiveAiService';

export function useReadingExercise() {
  const { part } = useParams();
  const navigate = useNavigate();
  const partNumber = parseInt(part || '1');

  const [penMode, setPenMode] = useState(false);

  const passageRef = useRef(null);
  const questionsRef = useRef(null);
  const sectionRef = useRef(null);
  const sentencesRef = useRef(null);
  const highlightRefs = useMemo(
    () => [passageRef, questionsRef, sectionRef, sentencesRef],
    []
  );

  useTextHighlighter(highlightRefs, { penMode });

  const [mode, setMode] = useState('bank'); // 'bank' | 'ai' | 'errors'
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exercise, setExercise] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [errorLogs, setErrorLogs] = useState([]);
  const [loadingErrors, setLoadingErrors] = useState(false);
  const [activeSectionTab, setActiveSectionTab] = useState('A');

  const loadSectionErrors = async () => {
    try {
      setLoadingErrors(true);
      const logs = await adaptiveAiService.getErrorLogs(`reading_part${partNumber}`, 50);
      setErrorLogs(logs || []);
    } catch (err) {
      console.error('Failed to load section errors:', err);
    } finally {
      setLoadingErrors(false);
    }
  };

  useEffect(() => {
    setStarted(false);
    setExercise(null);
    setResult(null);
    setUserAnswers({});
    if (mode === 'errors') {
      loadSectionErrors();
    }
  }, [partNumber, mode]);

  const loadExercise = async (selectedMode) => {
    try {
      setLoading(true);
      setResult(null);
      setUserAnswers({});
      setActiveSectionTab('A');
      setStarted(true);
      const data = await examService.getReadingExercise(partNumber, selectedMode);
      setExercise(data);
    } catch (err) {
      console.error('Failed to load reading exercise:', err);
      setExercise(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (itemId, val) => {
    setUserAnswers((prev) => ({ ...prev, [itemId]: val }));
  };

  const handleSubmit = async () => {
    if (Object.keys(userAnswers).length === 0) return;
    try {
      setSubmitting(true);
      const res = await examService.submitReadingExercise(partNumber, {
        part: partNumber,
        mode,
        exercise_id: exercise?.id,
        answers: userAnswers
      });
      setResult(res);
    } catch (err) {
      console.error('Failed to submit reading answers:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const isMultipleChoiceCloze = partNumber === 1;
  const isOpenClozeOrWordFormation = partNumber === 2 || partNumber === 3;
  const isKeyWordTransformation = partNumber === 4;
  const isReadingComprehension = partNumber === 5;
  const isGappedText = partNumber === 6;
  const isMultipleMatching = partNumber === 7;

  return {
    navigate,
    partNumber,
    penMode,
    setPenMode,
    passageRef,
    questionsRef,
    sectionRef,
    sentencesRef,
    highlightRefs,
    mode,
    setMode,
    started,
    loading,
    exercise,
    userAnswers,
    submitting,
    result,
    errorLogs,
    loadingErrors,
    activeSectionTab,
    setActiveSectionTab,
    loadExercise,
    handleAnswerChange,
    handleSubmit,
    isMultipleChoiceCloze,
    isOpenClozeOrWordFormation,
    isKeyWordTransformation,
    isReadingComprehension,
    isGappedText,
    isMultipleMatching
  };
}
