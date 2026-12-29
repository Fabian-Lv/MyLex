import { useState, useEffect, useMemo, useCallback } from 'react';
import { progressService } from '../../services/progressService';
import { adaptiveAiService } from '../../services/adaptiveAiService';
import { useVocabulary } from '../vocabulary/useVocabulary';

export function useStatistics() {
  const { lists, fetchLists } = useVocabulary();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [overall, setOverall] = useState(null);
  const [errorAnalytics, setErrorAnalytics] = useState({
    summary: { total: 0, new: 0, repeated: 0, improving: 0, overcome: 0 },
    items: []
  });
  const [loadingErrorAnalytics, setLoadingErrorAnalytics] = useState(true);

  const [filters, setFilters] = useState({
    game: '',
    list_id: '',
    word_type: '',
    start_date: '',
    end_date: ''
  });

  const [errorAreaFilter, setErrorAreaFilter] = useState('all');
  const [errorStatusFilter, setErrorStatusFilter] = useState('all');

  const loadErrorAnalytics = useCallback(async () => {
    setLoadingErrorAnalytics(true);
    try {
      const data = await adaptiveAiService.getErrorsAnalytics();
      if (data) setErrorAnalytics(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingErrorAnalytics(false);
    }
  }, []);

  const loadOverall = useCallback(async () => {
    try {
      const data = await progressService.getOverallStats();
      setOverall(data);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const loadDetailed = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const data = await progressService.getDetailedStats(activeFilters);
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLists();
    loadOverall();
    loadDetailed(filters);
    loadErrorAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    loadDetailed(filters);
  };

  const activityData = useMemo(
    () =>
      overall?.recent_activity?.map((a) => ({
        date: new Date(a.date).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }),
        count: a.count
      })) || [],
    [overall]
  );

  const randomData = useMemo(
    () =>
      overall?.random_distribution
        ? Object.entries(overall.random_distribution).map(([name, value]) => ({
            name: name.charAt(0).toUpperCase() + name.slice(1),
            value
          }))
        : [],
    [overall]
  );

  const filterSummary = useMemo(() => {
    if (!stats || stats.length === 0) return null;
    const answered = stats.filter((s) => s.is_correct !== null).length;
    const correct = stats.filter((s) => s.is_correct).length;
    return {
      totalPlayed: stats.length,
      avgAccuracy: Math.round((correct / answered || 0) * 100),
      mistakes: stats.filter((s) => s.is_correct === false).length,
      activeWords: new Set(stats.map((s) => s.word_id)).size
    };
  }, [stats]);

  const filteredErrorItems = useMemo(() => {
    return (errorAnalytics?.items || []).filter((item) => {
      if (errorAreaFilter !== 'all' && item.group !== errorAreaFilter) return false;
      if (errorStatusFilter !== 'all' && item.status !== errorStatusFilter) return false;
      return true;
    });
  }, [errorAnalytics, errorAreaFilter, errorStatusFilter]);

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
    randomData,
    filterSummary,
    errorAreaFilter,
    setErrorAreaFilter,
    errorStatusFilter,
    setErrorStatusFilter,
    filteredErrorItems
  };
}
