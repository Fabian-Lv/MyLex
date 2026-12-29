import ExamLayout from '../../components/exam/ExamLayout';
import ExamHeader from '../../components/exam/ExamHeader';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import SpeakingHeaderControls from '../../components/exam/speaking/SpeakingHeaderControls';
import SpeakingStartDebateCard from '../../components/exam/speaking/SpeakingStartDebateCard';
import SpeakingPromptCard from '../../components/exam/speaking/SpeakingPromptCard';
import SpeakingStarterSelector from '../../components/exam/speaking/SpeakingStarterSelector';
import SpeakingDialogueHistory from '../../components/exam/speaking/SpeakingDialogueHistory';
import SpeakingRecorderPanel from '../../components/exam/speaking/SpeakingRecorderPanel';
import SpeakingFeedbackPanel from '../../components/exam/speaking/SpeakingFeedbackPanel';
import { useSpeakingExercise } from '../../hooks/exam/useSpeakingExercise';

export default function SpeakingExercise() {
  const {
    navigate,
    user,
    partNumber,
    hasStarted,
    hasChosenStarter,
    coveredOptions,
    debatePhase,
    isExerciseCompleted,
    sessionGrammarErrors,
    sessionPronunciationTips,
    isPartnerSpeaking,
    prompt,
    decisionQuestion,
    images,
    options,
    isRecording,
    recordingSeconds,
    audioUrl,
    transcription,
    transcribing,
    evaluating,
    analysis,
    viewMode,
    setViewMode,
    errorLogs,
    loadingErrors,
    chatHistory,
    partnerLoading,
    loadSpeakingErrors,
    playPartnerTurnAudio,
    stopPartnerAudio,
    setupExercise,
    handleStartDebate,
    handlePartnerSpeaksFirst,
    handleUserSpeaksFirst,
    startRecording,
    stopRecording,
    advanceToDecisionPhase,
    handleTranscribeAndEvaluate,
    playTTS
  } = useSpeakingExercise();

  return (
    <ExamLayout>
      <ExamHeader
        onBack={() => navigate('/app/exam')}
        title={
          <>
            Speaking Test · <span className="text-[#00c3ff]">Part {partNumber >= 3 ? '3 & 4' : partNumber}</span>
          </>
        }
      >
        <SpeakingHeaderControls
          viewMode={viewMode}
          onSelectPractice={() => setViewMode('practice')}
          onSelectErrors={() => {
            setViewMode('errors');
            loadSpeakingErrors();
          }}
        />
      </ExamHeader>

      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-8">
        {viewMode === 'errors' ? (
          <ErrorReviewPanel
            errors={errorLogs}
            loading={loadingErrors}
            emptyTitle="No recorded Speaking errors yet"
            emptyMessage="Record and analyze a speaking response to track your grammar and pronunciation mistakes here."
            getPrompt={(log) => log.word_name || `Mistake #${log.id}`}
            getCategory={(log) => log.error_category}
          />
        ) : partNumber >= 3 && !hasStarted ? (
          <SpeakingStartDebateCard prompt={prompt} onStart={handleStartDebate} />
        ) : (
          <>
            <SpeakingPromptCard
              partNumber={partNumber}
              prompt={prompt}
              images={images}
              options={options}
              coveredOptions={coveredOptions}
            />

            {partNumber >= 3 && !hasChosenStarter && (
              <SpeakingStarterSelector
                user={user}
                onPartnerFirst={handlePartnerSpeaksFirst}
                onUserFirst={handleUserSpeaksFirst}
              />
            )}

            <SpeakingDialogueHistory
              partNumber={partNumber}
              chatHistory={chatHistory}
              isPartnerSpeaking={isPartnerSpeaking}
              partnerLoading={partnerLoading}
              debatePhase={debatePhase}
              options={options}
              coveredOptions={coveredOptions}
              decisionQuestion={decisionQuestion}
              onPlayTurnAudio={playPartnerTurnAudio}
              onStopPartnerAudio={stopPartnerAudio}
              onAdvanceToDecisionPhase={advanceToDecisionPhase}
            />

            {(partNumber < 3 || hasChosenStarter) && (
              <SpeakingRecorderPanel
                partNumber={partNumber}
                isRecording={isRecording}
                recordingSeconds={recordingSeconds}
                audioUrl={audioUrl}
                transcription={transcription}
                transcribing={transcribing}
                evaluating={evaluating}
                onStartRecording={startRecording}
                onStopRecording={stopRecording}
                onAnalyze={handleTranscribeAndEvaluate}
              />
            )}

            <SpeakingFeedbackPanel
              analysis={analysis}
              isExerciseCompleted={isExerciseCompleted}
              sessionPronunciationTips={sessionPronunciationTips}
              sessionGrammarErrors={sessionGrammarErrors}
              onRestart={() => setupExercise(partNumber)}
              onPlayTTS={playTTS}
            />
          </>
        )}
      </div>
    </ExamLayout>
  );
}
