import { useNavigate } from 'react-router-dom';
import { useStatistics } from '../../hooks/dashboard/useStatistics';
import StatisticsHeader from '../../components/dashboard/statistics/StatisticsHeader';
import ActivityChartCard from '../../components/dashboard/statistics/ActivityChartCard';
import MasteryDistributionCard from '../../components/dashboard/statistics/MasteryDistributionCard';
import StatisticsFilters from '../../components/dashboard/statistics/StatisticsFilters';
import FilterSummaryCards from '../../components/dashboard/statistics/FilterSummaryCards';
import DetailedProgressTable from '../../components/dashboard/statistics/DetailedProgressTable';
import ErrorAnalyticsTracker from '../../components/dashboard/statistics/ErrorAnalyticsTracker';

export default function Statistics() {
  const navigate = useNavigate();
  const {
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
  } = useStatistics();

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans pb-20 overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full"></div>
      </div>

      <StatisticsHeader onBack={() => navigate('/app/dashboard')} />

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-10">
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <ActivityChartCard overall={overall} activityData={activityData} />
          <MasteryDistributionCard randomData={randomData} />
        </section>

        <StatisticsFilters
          lists={lists}
          filters={filters}
          onFilterChange={handleFilterChange}
          onApply={applyFilters}
        />

        {!loading && <FilterSummaryCards summary={filterSummary} />}

        <DetailedProgressTable loading={loading} stats={stats} />

        <ErrorAnalyticsTracker
          errorAnalytics={errorAnalytics}
          loadingErrorAnalytics={loadingErrorAnalytics}
          filteredErrorItems={filteredErrorItems}
          errorAreaFilter={errorAreaFilter}
          setErrorAreaFilter={setErrorAreaFilter}
          errorStatusFilter={errorStatusFilter}
          setErrorStatusFilter={setErrorStatusFilter}
        />
      </main>
    </div>
  );
}
