import CreateListModal from '../../components/modals/CreateListModal';
import ListCard from '../../components/vocabulary/lists/ListCard';
import ListsEmptyState from '../../components/vocabulary/lists/ListsEmptyState';
import ListsPagination from '../../components/vocabulary/lists/ListsPagination';
import { useAllLists } from '../../hooks/vocabulary/useAllLists';

export default function AllLists() {
  const {
    navigate,
    lists,
    loading,
    isModalOpen,
    setIsModalOpen,
    currentPage,
    setCurrentPage,
    currentItems,
    totalPages,
    handleCreateList
  } = useAllLists();

  return (
    <div className="min-h-screen bg-[#071320] text-white p-6 md:p-12 relative z-[1] overflow-hidden font-sans">
      <div className="max-w-[1400px] mx-auto relative z-10">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6 border-b-2 border-[#00c3ff]/30 pb-6">
          <div>
            <h1 className="text-4xl md:text-[2.5rem] font-bold tracking-wide mb-2 text-white drop-shadow-[0_0_10px_rgba(0,195,255,0.5)]">
              Your <span className="text-[#00c3ff]">Lists</span>
            </h1>
            <p className="text-[#a0a0a0] text-lg font-medium">
              Organize your vocabulary into personalized collections.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="group relative inline-flex items-center justify-center px-8 py-3.5 text-sm font-bold tracking-wider uppercase text-[#00c3ff] transition-all duration-300 bg-[#0e0c1d]/60 backdrop-blur-sm border border-[#00c3ff]/50 rounded-full hover:bg-[#00c3ff]/20 hover:border-[#00c3ff] shadow-[0_0_10px_rgba(0,195,255,0.2)] hover:shadow-[0_0_20px_rgba(0,195,255,0.5)]"
          >
            <svg className="w-5 h-5 mr-2 transform group-hover:rotate-90 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New List
          </button>
        </header>

        {loading && lists.length === 0 ? (
          <div className="flex justify-center py-20">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#00c3ff] border-t-transparent shadow-[0_0_15px_rgba(0,195,255,0.5)]" />
          </div>
        ) : (
          <>
            {lists.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[25px] justify-items-center mb-12">
                {currentItems.map((list) => (
                  <ListCard
                    key={list.id}
                    list={list}
                    onOpen={(id) => navigate(`/app/list/${id}`)}
                  />
                ))}
              </div>
            ) : (
              <ListsEmptyState />
            )}

            <ListsPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
              onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            />
          </>
        )}
      </div>

      <CreateListModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateList}
      />
    </div>
  );
}
