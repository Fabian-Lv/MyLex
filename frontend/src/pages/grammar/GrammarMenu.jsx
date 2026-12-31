import { motion } from 'framer-motion';
import { FaExclamationTriangle, FaPlay } from 'react-icons/fa';
import { useGrammarMenu } from '../../hooks/grammar/useGrammarMenu';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import GrammarHeader from '../../components/grammar/shared/GrammarHeader';
import GrammarRoadmapBanner from '../../components/grammar/menu/GrammarRoadmapBanner';
import GrammarSetupForm from '../../components/grammar/menu/GrammarSetupForm';

export default function GrammarMenu() {
  const {
    navigate,
    lists,
    topics,
    loadingTopics,
    selectedLanguage,
    setSelectedLanguage,
    selectedTopicIds,
    toggleTopicId,
    selectedListIds,
    toggleListId,
    selectedMode,
    setSelectedMode,
    aiLimit,
    menuTab,
    setMenuTab,
    errorLogs,
    loadingErrors,
    loadGrammarErrors,
    handleStart
  } = useGrammarMenu();

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-12">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full" />

      <GrammarHeader
        onBack={() => navigate('/app/dashboard')}
        title={
          <>
            Grammar <span className="text-[#00c3ff]">Practice</span>
          </>
        }
      />

      <div className="w-full max-w-4xl mx-auto px-4 md:px-12 py-4 md:py-10 relative z-10">
        <GrammarRoadmapBanner onExplore={() => navigate('/app/grammar/roadmap')} />

        <div className="flex items-center justify-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl max-w-md mx-auto mb-8">
          <button
            onClick={() => setMenuTab('setup')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              menuTab === 'setup'
                ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaPlay className="text-[10px]" />
            <span>Practice Setup</span>
          </button>

          <button
            onClick={() => {
              setMenuTab('errors');
              loadGrammarErrors();
            }}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              menuTab === 'errors'
                ? 'bg-[#00c3ff] text-slate-950 shadow-[0_0_15px_rgba(0,195,255,0.4)] font-black'
                : 'text-slate-400 hover:text-[#00c3ff]'
            }`}
          >
            <FaExclamationTriangle className="text-[11px]" />
            <span>My Errors ({errorLogs.length})</span>
          </button>
        </div>

        {menuTab === 'errors' ? (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
            <ErrorReviewPanel
              title="Recorded Grammar Practice Mistakes"
              subtitle="Mistakes saved during Grammar Practice sessions across topics and lists."
              errors={errorLogs}
              loading={loadingErrors}
              emptyTitle="No recorded errors yet"
              emptyMessage="Start a grammar practice session and any mistakes will appear here."
              getPrompt={(log) =>
                log.exercise_data?.context_sentence ||
                (log.exercise_data?.sentence_parts ? log.exercise_data.sentence_parts.join(' ___ ') : null) ||
                log.word_name ||
                `Exercise #${log.id}`
              }
              getCategory={(log) => log.error_category}
              getItemLabel={(log) => log.exercise_data?.dynamic?.replace(/_/g, ' ')}
            />
          </motion.div>
        ) : (
          <GrammarSetupForm
            selectedLanguage={selectedLanguage}
            onChangeLanguage={setSelectedLanguage}
            topics={topics}
            loadingTopics={loadingTopics}
            selectedTopicIds={selectedTopicIds}
            onToggleTopic={toggleTopicId}
            lists={lists}
            selectedListIds={selectedListIds}
            onToggleList={toggleListId}
            selectedMode={selectedMode}
            onSelectMode={setSelectedMode}
            aiLimit={aiLimit}
            onStart={handleStart}
          />
        )}
      </div>
    </div>
  );
}
