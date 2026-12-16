import React, { useState } from 'react';
import { categories, filterTabs } from '../../components/dashboard/categories';
import { useDashboard } from '../../hooks/dashboard/useDashboard';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import DashboardFilters from '../../components/dashboard/DashboardFilters';
import LearningPathModal from '../../components/dashboard/LearningPathModal';
import CategorySection from '../../components/dashboard/CategorySection';

export default function Dashboard() {
  const {
    user,
    logout,
    words,
    lists,
    loading,
    navigate,
    stats
  } = useDashboard();

  const [activeTab, setActiveTab] = useState('all');
  const [showLearningPath, setShowLearningPath] = useState(false);

  const visibleCategories = Object.entries(categories).filter(([catName]) => {
    if (activeTab === 'all') return true;
    return catName === activeTab;
  });

  return (
    <div className="min-h-screen bg-[#071320] pt-24 md:pt-28 relative z-[1] overflow-x-hidden font-sans">
      <div className="absolute top-0 left-0 w-full overflow-hidden leading-none z-0">
        <svg
          data-name="Layer 1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="relative block h-[500px] w-[calc(600%+1.3px)]"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
            className="fill-[#072138] opacity-80"
          ></path>
        </svg>
      </div>

      <div className="w-full max-w-[1400px] mx-auto relative z-10 px-4 md:px-6 pb-16">
        <DashboardHeader user={user} logout={logout} navigate={navigate} stats={stats} />

        <DashboardFilters
          filterTabs={filterTabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onHowToStart={() => setShowLearningPath(true)}
        />

        <LearningPathModal
          open={showLearningPath}
          onClose={() => setShowLearningPath(false)}
          navigate={navigate}
        />

        {visibleCategories.map(([catName, items]) => (
          <CategorySection
            key={catName}
            catName={catName}
            items={items}
            navigate={navigate}
            loading={loading}
            lists={lists}
            words={words}
          />
        ))}
      </div>
    </div>
  );
}
