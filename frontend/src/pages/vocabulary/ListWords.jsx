import { IoAddCircleSharp } from 'react-icons/io5';
import { FaCog, FaCopy } from 'react-icons/fa';
import { MdOutlineDriveFileMove } from 'react-icons/md';
import { GrPrevious, GrNext } from 'react-icons/gr';
import { AnimatePresence } from 'framer-motion';
import { useListWords } from '../../hooks/vocabulary/useListWords';
import { usePaginate } from '../../hooks/common/usePaginate';
import WordDetailModal from '../../components/modals/WordDetailModal';
import WordCard from '../../components/vocabulary/listWords/WordCard';
import EditListModal from '../../components/vocabulary/listWords/EditListModal';
import MoveWordModal from '../../components/vocabulary/listWords/MoveWordModal';
import DeleteWordModal from '../../components/vocabulary/listWords/DeleteWordModal';

export default function ListWords() {
  const {
    list, lists, loading, id, navigate,
    showEditListMenu, setShowEditListMenu,
    showMoveMenu, setShowMoveMenu,
    showConfirmDelete, setShowConfirmDelete,
    showDetailModal, setShowDetailModal,
    newTitle, setNewTitle,
    newPrivacy, setNewPrivacy,
    newLanguage, setNewLanguage,
    wordToMove, setWordToMove,
    wordToDelete, setWordToDelete,
    wordForDetail,
    deleteMode, setDeleteMode,
    currentPage, setCurrentPage,
    itemsPerPage,
    playSound,
    handleEditList, handleDeleteList, handleDeleteWord, handleMoveWord, handleCopyList, handleCopyCSV,
    openDetail, isOwner
  } = useListWords();

  const { currentItems, totalPages } = usePaginate(currentPage, itemsPerPage, list?.words || []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#071320] flex justify-center items-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#00c3ff] border-t-transparent shadow-[0_0_15px_rgba(0,195,255,0.5)]" />
      </div>
    );
  }

  if (!list) {
    return (
      <div className="min-h-screen bg-[#071320] flex flex-col items-center justify-center text-white">
        <h2 className="text-2xl font-bold mb-4 drop-shadow-[0_0_10px_rgba(0,195,255,0.5)]">List not found</h2>
        <button
          onClick={() => navigate('/app/lists')}
          className="text-[#00c3ff] hover:text-white transition-colors duration-300 underline underline-offset-4"
        >
          Go back to lists
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#071320] text-white p-6 md:p-12 font-sans relative z-[1] overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <header className="mb-12 border-b-2 border-[#00c3ff]/30 pb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <button
              onClick={() => navigate('/app/lists')}
              className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] mb-4 transition-colors duration-300 font-bold uppercase tracking-widest text-xs"
            >
              <GrPrevious className="w-4 h-4 mr-2 transform group-hover:-translate-x-1 transition-transform duration-300" />
              Back to Lists
            </button>

            <h1 className="text-3xl md:text-[2.5rem] font-bold text-white drop-shadow-[0_0_10px_rgba(0,195,255,0.5)] tracking-wide flex items-center gap-3">
              {list.name}
              {isOwner && (
                <button
                  onClick={() => {
                    setNewTitle(list.name);
                    setNewPrivacy(list.privacy || 'public');
                    setNewLanguage(list.language || 'English');
                    setShowEditListMenu(true);
                  }}
                  className="text-[#a0a0a0] hover:text-[#00c3ff] transition-colors text-xl"
                  title="Settings"
                >
                  <FaCog />
                </button>
              )}
            </h1>

            <div className="flex gap-2 mt-3 mb-2">
              <span className="text-[10px] uppercase font-bold px-2 py-1 bg-[#00c3ff]/10 text-[#00c3ff] border border-[#00c3ff]/30 rounded-md">
                {list.language || 'English'}
              </span>
              <span className="text-[10px] uppercase font-bold px-2 py-1 bg-white/10 text-[#a0a0a0] border border-white/20 rounded-md">
                {list.privacy === 'friends' ? 'Friends Only' : list.privacy || 'Public'}
              </span>
            </div>

            <p className="text-[#a0a0a0] mt-1 font-medium tracking-wide">
              <span className="text-[#00c3ff] font-bold">{list.words?.length || 0}</span> words in this list
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleCopyCSV}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#0e0c1d]/60 backdrop-blur-sm border border-[#00c3ff]/50 text-[#00c3ff] rounded-full hover:bg-[#00c3ff]/20 hover:border-[#00c3ff] shadow-[0_0_10px_rgba(0,195,255,0.2)] hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] transition-all duration-300 font-bold tracking-wider uppercase text-sm"
            >
              <FaCopy size={20} />
              Copy CSV
            </button>
            {isOwner ? (
              <button
                onClick={() => navigate(`/app/create-word?listId=${id}`)}
                className="flex items-center gap-2 px-6 py-2.5 bg-[#0e0c1d]/60 backdrop-blur-sm border border-[#00c3ff]/50 text-[#00c3ff] rounded-full hover:bg-[#00c3ff]/20 hover:border-[#00c3ff] shadow-[0_0_10px_rgba(0,195,255,0.2)] hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] transition-all duration-300 font-bold tracking-wider uppercase text-sm"
              >
                <IoAddCircleSharp size={20} />
                Add Word
              </button>
            ) : (
              <button
                onClick={handleCopyList}
                className="flex items-center gap-2 px-6 py-2.5 bg-[#0e0c1d]/60 backdrop-blur-sm border border-[#00c3ff]/50 text-[#00c3ff] rounded-full hover:bg-[#00c3ff]/20 hover:border-[#00c3ff] shadow-[0_0_10px_rgba(0,195,255,0.2)] hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] transition-all duration-300 font-bold tracking-wider uppercase text-sm"
              >
                <MdOutlineDriveFileMove size={20} />
                Copy List
              </button>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[25px] justify-items-center mb-12">
          {currentItems.length > 0 ? (
            currentItems.map((word) => (
              <WordCard
                key={word.id}
                word={word}
                isOwner={isOwner}
                onOpenDetail={openDetail}
                onPlaySound={playSound}
                onEdit={(wordId) => navigate(`/app/word/edit/${wordId}`)}
                onMove={(w) => {
                  setWordToMove(w);
                  setShowMoveMenu(true);
                }}
                onDelete={(w) => {
                  setWordToDelete(w);
                  setShowConfirmDelete(true);
                }}
              />
            ))
          ) : (
            <div className="col-span-full py-20 w-full text-center bg-[#0e0c1d]/40 backdrop-blur-sm rounded-[20px] border-2 border-[#00c3ff]/20 border-dashed">
              <h3 className="text-2xl text-[#00c3ff] font-bold mb-3 drop-shadow-[0_0_5px_rgba(0,195,255,0.5)]">
                No words yet
              </h3>
              <p className="text-[#a0a0a0] max-w-md mx-auto">
                Your list is empty. Click the <span className="text-[#00c3ff] font-bold">&quot;Add Word&quot;</span> button above to start building your vocabulary.
              </p>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-12">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-3 rounded-full bg-[#0e0c1d]/60 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:border-[#00c3ff] hover:shadow-[0_0_10px_rgba(0,195,255,0.3)] disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300"
            >
              <GrPrevious />
            </button>
            <span className="text-[#a0a0a0] font-bold tracking-wider text-sm uppercase">
              Page <span className="text-[#00c3ff] mx-1 text-base">{currentPage}</span> of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-3 rounded-full bg-[#0e0c1d]/60 border border-[#00c3ff]/30 text-[#00c3ff] hover:bg-[#00c3ff]/20 hover:border-[#00c3ff] hover:shadow-[0_0_10px_rgba(0,195,255,0.3)] disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300"
            >
              <GrNext />
            </button>
          </div>
        )}
      </div>

      <EditListModal
        open={showEditListMenu}
        newTitle={newTitle}
        setNewTitle={setNewTitle}
        newPrivacy={newPrivacy}
        setNewPrivacy={setNewPrivacy}
        newLanguage={newLanguage}
        setNewLanguage={setNewLanguage}
        onClose={() => setShowEditListMenu(false)}
        onSave={handleEditList}
        onDeleteList={handleDeleteList}
      />

      <MoveWordModal
        open={showMoveMenu}
        wordToMove={wordToMove}
        lists={lists}
        currentListId={id}
        onToggleDeleteMode={() => setDeleteMode(!deleteMode)}
        onMoveWord={handleMoveWord}
        onClose={() => setShowMoveMenu(false)}
      />

      <DeleteWordModal
        open={showConfirmDelete}
        wordToDelete={wordToDelete}
        onClose={() => setShowConfirmDelete(false)}
        onConfirm={handleDeleteWord}
      />

      <AnimatePresence>
        {showDetailModal && (
          <WordDetailModal
            word={wordForDetail}
            onClose={() => setShowDetailModal(false)}
            onPlay={playSound}
            onEdit={(wordId) => navigate(`/app/word/edit/${wordId}`)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
