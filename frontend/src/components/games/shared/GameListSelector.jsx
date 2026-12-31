import { MdNotStarted } from 'react-icons/md';

export default function GameListSelector({
  heading = 'Select a List to Play',
  emptyMessage = "You don't have any lists yet.",
  lists,
  selectedListId,
  onSelectList,
  loading,
  hasSavedState,
  onStart
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 mt-12">
      <div className="bg-[#0e0c1d]/60 backdrop-blur-[10px] border border-[#00c3ff]/20 rounded-[20px] p-8 w-full max-w-md shadow-[0_5px_15px_rgba(0,0,0,0.3)]">
        <h2 className="text-xl font-bold mb-6 text-center">{heading}</h2>
        {lists.length === 0 ? (
          <p className="text-[#a0a0a0] text-center italic">{emptyMessage}</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-3 mb-6 justify-center">
              {lists.map((list) => (
                <button
                  key={list.id}
                  onClick={() => onSelectList(list.id)}
                  className={`px-4 py-2 rounded-[10px] text-sm font-bold tracking-wide transition-all border ${
                    selectedListId === list.id
                      ? 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff] shadow-[0_0_10px_rgba(0,195,255,0.3)]'
                      : 'bg-[#071320] border-[#00c3ff]/30 text-[#a0a0a0] hover:border-[#00c3ff]/60 hover:text-white'
                  }`}
                >
                  {list.name}
                </button>
              ))}
            </div>
            <button
              disabled={!selectedListId || loading}
              onClick={onStart}
              className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-[#0e0c1d]/60 border border-[#00c3ff]/50 text-[#00c3ff] hover:bg-[#00c3ff]/20 shadow-[0_0_10px_rgba(0,195,255,0.2)] hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] font-bold uppercase tracking-wider rounded-full transition-all disabled:opacity-50"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#00c3ff] border-t-transparent" />
              ) : (
                <>
                  <MdNotStarted size={22} /> {hasSavedState ? 'Continue Session' : 'Start Session'}
                </>
              )}
            </button>
            {hasSavedState && (
              <p className="text-xs text-center text-[#00c3ff] mt-2 italic">
                *Progress expires 24h after your last action.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
