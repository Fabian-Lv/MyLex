import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import TheoryView from '../../components/grammar/TheoryView';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import GrammarHeader from '../../components/grammar/shared/GrammarHeader';
import TopicTabBar from '../../components/grammar/topic/TopicTabBar';
import TopicStudyTab from '../../components/grammar/topic/TopicStudyTab';
import TopicPracticeTab from '../../components/grammar/topic/TopicPracticeTab';
import { useGrammarTopic } from '../../hooks/grammar/useGrammarTopic';

export default function GrammarTopicPage() {
  const navigate = useNavigate();
  const {
    slug,
    activeTab,
    setActiveTab,
    loading,
    theory,
    studyStarted,
    studyQuestions,
    studyAnswers,
    setStudyAnswers,
    studyIndex,
    setStudyIndex,
    practiceStarted,
    practiceQuestions,
    practiceAnswers,
    setPracticeAnswers,
    practiceIndex,
    setPracticeIndex,
    practiceSubmitting,
    practiceResult,
    resultReviewIndex,
    setResultReviewIndex,
    topicErrors,
    loadingErrors,
    loadStudyExercises,
    loadPracticeExercises,
    handleTabSwitch,
    handleSubmitPractice,
    currentStudyQ,
    currentPracticeQ
  } = useGrammarTopic();

  const openMoreExercises = () =>
    navigate('/app/grammar', {
      state: {
        preselectedTopicId: slug,
        selectedLanguage: 'en',
        selectedMode: 'no_ai'
      }
    });

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      <GrammarHeader
        onBack={() => navigate('/app/grammar/roadmap')}
        backLabel="Roadmap"
        title={<span className="line-clamp-1 max-w-md">{theory?.title || 'Grammar Pillar'}</span>}
      />

      <TopicTabBar activeTab={activeTab} onSwitchTab={handleTabSwitch} />

      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-8 relative z-10">
        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-3">
            <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Loading content...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === 'theory' && (
              <motion.div
                key="theory"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <TheoryView
                  theory={theory}
                  onContinueToExercises={() => handleTabSwitch('study')}
                />
              </motion.div>
            )}

            {activeTab === 'study' && (
              <TopicStudyTab
                theoryTitle={theory?.title}
                studyStarted={studyStarted}
                studyQuestions={studyQuestions}
                studyAnswers={studyAnswers}
                setStudyAnswers={setStudyAnswers}
                studyIndex={studyIndex}
                setStudyIndex={setStudyIndex}
                currentStudyQ={currentStudyQ}
                onLoadStudy={loadStudyExercises}
                onProceedToPractice={() => handleTabSwitch('practice')}
              />
            )}

            {activeTab === 'practice' && (
              <TopicPracticeTab
                theoryTitle={theory?.title}
                practiceStarted={practiceStarted}
                practiceResult={practiceResult}
                practiceQuestions={practiceQuestions}
                practiceAnswers={practiceAnswers}
                setPracticeAnswers={setPracticeAnswers}
                practiceIndex={practiceIndex}
                setPracticeIndex={setPracticeIndex}
                practiceSubmitting={practiceSubmitting}
                resultReviewIndex={resultReviewIndex}
                setResultReviewIndex={setResultReviewIndex}
                currentPracticeQ={currentPracticeQ}
                onLoadPractice={() => loadPracticeExercises(false)}
                onSubmitPractice={handleSubmitPractice}
                onOpenMoreExercises={openMoreExercises}
                onOpenErrors={() => handleTabSwitch('errors')}
                onReturnRoadmap={() => navigate('/app/grammar/roadmap')}
              />
            )}

            {activeTab === 'errors' && (
              <motion.div
                key="errors"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <ErrorReviewPanel
                  title={`Recorded Errors · ${theory?.title || slug}`}
                  subtitle="Mistakes saved from Adaptive Practice for this grammar pillar."
                  errors={topicErrors}
                  loading={loadingErrors}
                  emptyTitle="No recorded errors for this topic yet"
                  emptyMessage="Complete an Adaptive Practice session to track areas for improvement here."
                  ctaLabel="Practice Missed Questions"
                  onPracticeErrors={() => {
                    setActiveTab('practice');
                    loadPracticeExercises(true);
                  }}
                  getPrompt={(log) => log.exercise_data?.stem || log.word_name || `Question #${log.id}`}
                  getLevel={(log) => log.exercise_data?.level}
                  getCategory={(log) => log.exercise_data?.question_type}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
