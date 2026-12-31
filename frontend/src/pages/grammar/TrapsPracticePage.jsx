import { useNavigate } from 'react-router-dom';
import { FaPlay, FaExclamationTriangle, FaBookOpen } from 'react-icons/fa';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import GrammarHeader from '../../components/grammar/shared/GrammarHeader';
import TrapsSessionSummary from '../../components/grammar/traps/TrapsSessionSummary';
import TrapsActiveSession from '../../components/grammar/traps/TrapsActiveSession';
import TrapsRoadmapView from '../../components/grammar/traps/TrapsRoadmapView';
import TrapsSetupView from '../../components/grammar/traps/TrapsSetupView';
import { useTrapsPractice } from '../../hooks/grammar/useTrapsPractice';

export default function TrapsPracticePage() {
  const navigate = useNavigate();
  const {
    menuTab,
    setMenuTab,
    selectedPillar,
    setSelectedPillar,
    loading,
    summary,
    errorLogs,
    loadingErrors,
    selectedLevel,
    setSelectedLevel,
    selectedCategory,
    setSelectedCategory,
    sessionSize,
    setSessionSize,
    startingSession,
    sessionNotice,
    setSessionNotice,
    sessionActive,
    setSessionActive,
    sessionTraps,
    currentIndex,
    selectedOption,
    hasAnswered,
    sessionResults,
    sessionFinished,
    lastSessionMode,
    currentTrap,
    currentOptions,
    refreshErrors,
    startSession,
    handleSelectOption,
    handleNextTrap,
    difficultyBadge
  } = useTrapsPractice();

  const handleBack = () => {
    if (sessionActive && !sessionFinished) {
      if (confirm('Do you want to exit the current traps session?')) {
        setSessionActive(false);
      }
    } else {
      navigate('/app/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      <GrammarHeader
        onBack={handleBack}
        backLabel={sessionActive ? 'Back to Menu' : 'Dashboard'}
        title={
          <>
            Grammar <span className="text-[#00c3ff]">Traps Training</span>
          </>
        }
      />

      <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-8 relative z-10">
        {sessionFinished ? (
          <TrapsSessionSummary
            sessionResults={sessionResults}
            lastSessionMode={lastSessionMode}
            onBackToMenu={() => setSessionActive(false)}
            onPracticeAgain={(mode) => startSession(mode)}
          />
        ) : sessionActive && currentTrap ? (
          <TrapsActiveSession
            currentTrap={currentTrap}
            currentIndex={currentIndex}
            totalTraps={sessionTraps.length}
            currentOptions={currentOptions}
            selectedOption={selectedOption}
            hasAnswered={hasAnswered}
            difficultyBadge={difficultyBadge}
            onSelectOption={handleSelectOption}
            onNextTrap={handleNextTrap}
          />
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl max-w-xl mx-auto">
              <button
                onClick={() => setMenuTab('roadmap')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  menuTab === 'roadmap'
                    ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FaBookOpen className="text-[11px]" />
                <span>Theory Roadmap</span>
              </button>

              <button
                onClick={() => {
                  setSelectedPillar(null);
                  setMenuTab('setup');
                }}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  menuTab === 'setup'
                    ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FaPlay className="text-[10px]" />
                <span>Practice</span>
              </button>

              <button
                onClick={() => {
                  setSelectedPillar(null);
                  setMenuTab('errors');
                  refreshErrors();
                }}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  menuTab === 'errors'
                    ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                    : 'text-slate-400 hover:text-[#00c3ff]'
                }`}
              >
                <FaExclamationTriangle className="text-[11px]" />
                <span>My Errors ({errorLogs.length})</span>
              </button>
            </div>

            {menuTab === 'roadmap' ? (
              <TrapsRoadmapView
                selectedPillar={selectedPillar}
                setSelectedPillar={setSelectedPillar}
                loading={loading}
                masteredCount={summary.mastered}
                onStartPillarPractice={(cat) => {
                  setSelectedCategory(cat);
                  setSelectedPillar(null);
                  setMenuTab('setup');
                  startSession('adaptive', cat);
                }}
                onGoToSetupWithCategory={(cat) => {
                  setSelectedCategory(cat);
                  setMenuTab('setup');
                }}
              />
            ) : menuTab === 'setup' ? (
              <TrapsSetupView
                loading={loading}
                masteredCount={summary.mastered}
                selectedLevel={selectedLevel}
                setSelectedLevel={setSelectedLevel}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                sessionSize={sessionSize}
                setSessionSize={setSessionSize}
                sessionNotice={sessionNotice}
                setSessionNotice={setSessionNotice}
                startingSession={startingSession}
                onStartSession={startSession}
              />
            ) : (
              <ErrorReviewPanel
                title="Recorded Traps Mistakes"
                subtitle="Mistakes saved from your previous Grammar Traps sessions."
                errors={errorLogs}
                loading={loadingErrors}
                emptyTitle="No recorded errors yet"
                emptyMessage="Complete a traps practice session and any mistakes will appear here for focused review."
                ctaLabel="Practice Missed Traps"
                onPracticeErrors={() => startSession('errors_only')}
                starting={startingSession}
                getPrompt={(log) => log.exercise_data?.trap_prompt || log.word_name || `Trap #${log.trap_id || log.id}`}
                getLevel={(log) => log.exercise_data?.level}
                getCategory={(log) => log.exercise_data?.category || log.error_category}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
