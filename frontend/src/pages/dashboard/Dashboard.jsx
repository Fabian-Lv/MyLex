import { filterTabs } from '../../components/dashboard/categories';
import { useDashboard } from '../../hooks/dashboard/useDashboard';
import DashboardBackground from '../../components/dashboard/DashboardBackground';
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
    stats,
    activeTab,
    setActiveTab,
    showLearningPath,
    setShowLearningPath,
    visibleCategories
  } = useDashboard();

  return (
    <div className="min-h-screen bg-[#071320] pt-24 md:pt-28 relative z-[1] overflow-x-hidden font-sans">
      <DashboardBackground />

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
