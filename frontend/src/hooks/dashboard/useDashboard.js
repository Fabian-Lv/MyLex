import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { useVocabulary } from '../vocabulary/useVocabulary';
import { progressService } from '../../services/progressService';
import { categories } from '../../components/dashboard/categories';

export function useDashboard() {
  const { user, logout } = useAuth();
  const { words, lists, fetchWords, fetchLists, loading } = useVocabulary();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [showLearningPath, setShowLearningPath] = useState(false);

  useEffect(() => {
    fetchWords();
    fetchLists();
    loadStats();
  }, [fetchWords, fetchLists]);

  const loadStats = async () => {
    try {
      const data = await progressService.getOverallStats();
      setStats(data);
    } catch (e) {
      console.error('Dashboard stats error:', e);
    }
  };

  const activityData = stats?.recent_activity?.map((a) => ({
    date: new Date(a.date).toLocaleDateString(undefined, { weekday: 'short' }),
    count: a.count
  })) || [];

  const visibleCategories = useMemo(() => {
    return Object.entries(categories).filter(([catName]) => {
      if (activeTab === 'all') return true;
      return catName === activeTab;
    });
  }, [activeTab]);

  return {
    user,
    logout,
    words,
    lists,
    loading,
    navigate,
    stats,
    activityData,
    activeTab,
    setActiveTab,
    showLearningPath,
    setShowLearningPath,
    visibleCategories
  };
}
