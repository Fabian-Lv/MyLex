import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { roadmapService } from '../../services/roadmapService';

export function useGrammarRoadmap() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [topics, setTopics] = useState([]);
  const [overallProgress, setOverallProgress] = useState(0);

  const fetchRoadmap = useCallback(async () => {
    try {
      setLoading(true);
      const data = await roadmapService.getRoadmapOverview();
      setTopics(data.topics || []);
      setOverallProgress(data.overall_progress || 0);
    } catch (err) {
      console.error('Failed to load roadmap:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoadmap();
  }, [fetchRoadmap]);

  return {
    navigate,
    loading,
    topics,
    overallProgress
  };
}
