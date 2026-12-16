import { useState, useEffect } from 'react';
import { progressService } from '../../services/progressService';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import { useVocabulary } from '../vocabulary/useVocabulary';

export function useStatistics() {
  const { lists, fetchLists } = useVocabulary();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [overall, setOverall] = useState(null);
  const [errorAnalytics, setErrorAnalytics] = useState({ summary: { total: 0, new: 0, repeated: 0, improving: 0, overcome: 0 }, items: [] });
  const [loadingErrorAnalytics, setLoadingErrorAnalytics] = useState(true);

  // Filters
  const [filters, setFilters] = useState({
    game: '',
    list_id: '',
    word_type: '',
    start_date: '',
    end_date: ''
  });

  useEffect(() => {
    fetchLists();
    loadOverall();
    loadDetailed();
    loadErrorAnalytics();
  }, []);

  const loadErrorAnalytics = async () => {
    setLoadingErrorAnalytics(true);
    try {
      const data = await adaptiveAiService.getErrorsAnalytics();
      if (data) setErrorAnalytics(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingErrorAnalytics(false);
    }
  };

  const loadOverall = async () => {
    try {
      const data = await progressService.getOverallStats();
      setOverall(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadDetailed = async () => {
    setLoading(true);
    try {
      const data = await progressService.getDetailedStats(filters);
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    loadDetailed();
  };

  const activityData = overall?.recent_activity?.map(a => ({
    date: new Date(a.date).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }),
    count: a.count
  })) || [];

  const randomData = overall?.random_distribution ? Object.entries(overall.random_distribution).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  })) : [];

  return {
    lists,
    loading,
    stats,
    overall,
    errorAnalytics,
    loadingErrorAnalytics,
    filters,
    handleFilterChange,
    applyFilters,
    activityData,
    randomData
  };
}
