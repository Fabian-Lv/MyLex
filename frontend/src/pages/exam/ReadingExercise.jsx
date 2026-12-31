import ExamLayout from '../../components/exam/ExamLayout';
import ExamHeader from '../../components/exam/ExamHeader';
import HighlightToolbar from '../../components/common/HighlightToolbar';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import ReadingModeSelector from '../../components/exam/reading/ReadingModeSelector';
import ReadingStartPanel from '../../components/exam/reading/ReadingStartPanel';
import ReadingExerciseBanner from '../../components/exam/reading/ReadingExerciseBanner';
import ReadingSubmitFooter from '../../components/exam/reading/ReadingSubmitFooter';
import ReadingGapsPart from '../../components/exam/reading/parts/ReadingGapsPart';
import ReadingTransformationsPart from '../../components/exam/reading/parts/ReadingTransformationsPart';
import ReadingComprehensionPart from '../../components/exam/reading/parts/ReadingComprehensionPart';
import ReadingGappedTextPart from '../../components/exam/reading/parts/ReadingGappedTextPart';
import ReadingMatchingPart from '../../components/exam/reading/parts/ReadingMatchingPart';
import { useReadingExercise } from '../../hooks/exam/useReadingExercise';

export default function ReadingExercise() {
  const {
    navigate,
    partNumber,
    penMode,
    setPenMode,
    passageRef,
    questionsRef,
    sectionRef,
    sentencesRef,
    highlightRefs,
    mode,
    setMode,
    started,
    loading,
    exercise,
    userAnswers,
    submitting,
    result,
    errorLogs,
    loadingErrors,
    activeSectionTab,
    setActiveSectionTab,
    loadExercise,
    handleAnswerChange,
    handleSubmit,
    isMultipleChoiceCloze,
    isOpenClozeOrWordFormation,
    isKeyWordTransformation,
    isReadingComprehension,
    isGappedText,
    isMultipleMatching
  } = useReadingExercise();

  return (
    <ExamLayout>
      <ExamHeader
        onBack={() => navigate('/app/exam')}
        title={
          <>
            Reading &amp; Use of English · <span className="text-[#00c3ff]">Part {partNumber}</span>
          </>
        }
      >
        <ReadingModeSelector mode={mode} onSelectMode={setMode} />
      </ExamHeader>

      {started && exercise && (
        <HighlightToolbar
          penMode={penMode}
          setPenMode={setPenMode}
          containerRefs={highlightRefs}
          fixed
        />
      )}

      <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-8">
        {!started ? (
          mode === 'errors' ? (
            <ErrorReviewPanel
              title={`Reading Part ${partNumber} · Recorded Errors`}
              subtitle="Review mistakes logged in this section or retry an exercise where errors occurred."
              errors={errorLogs}
              loading={loadingErrors}
              emptyTitle={`No recorded errors found for Part ${partNumber}`}
              emptyMessage="Complete exercises in Bank or AI mode to track mistakes here."
              ctaLabel="Retry Failed Exercise"
              onPracticeErrors={() => loadExercise('errors')}
              getPrompt={(log) => log.exercise_data?.title || `Reading Part ${partNumber}`}
              getCategory={(log) => log.error_category}
              getItemLabel={(log) => {
                if (log.exercise_data?.failed_gap) return `Gap ${log.exercise_data.failed_gap}`;
                if (log.exercise_data?.failed_item) return `Item ${log.exercise_data.failed_item}`;
                if (log.exercise_data?.failed_question) return `Question ${log.exercise_data.failed_question}`;
                return null;
              }}
            />
          ) : (
            <ReadingStartPanel
              partNumber={partNumber}
              mode={mode}
              onSelectMode={setMode}
              onStart={loadExercise}
            />
          )
        ) : loading ? (
          <div className="py-24 text-center text-gray-400 space-y-3">
            <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">
              Loading Part {partNumber} exercise ({mode === 'ai' ? 'Generating with AI...' : mode === 'errors' ? 'Searching previous errors in this section...' : 'Fetching from bank'})...
            </p>
          </div>
        ) : !exercise ? (
          <div className="p-12 text-center text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
            {mode === 'errors' ? 'No registered errors found for this part yet. Good job!' : 'No exercise available. Try switching mode.'}
          </div>
        ) : (
          <div className="space-y-8">
            <ReadingExerciseBanner
              partNumber={partNumber}
              mode={mode}
              exercise={exercise}
              passageRef={passageRef}
              onReload={loadExercise}
            />

            {(isOpenClozeOrWordFormation || isMultipleChoiceCloze) && (
              <ReadingGapsPart
                gaps={exercise.gaps}
                questionsRef={questionsRef}
                userAnswers={userAnswers}
                result={result}
                onAnswerChange={handleAnswerChange}
              />
            )}

            {isKeyWordTransformation && (
              <ReadingTransformationsPart
                pairs={exercise.pairs}
                userAnswers={userAnswers}
                result={result}
                onAnswerChange={handleAnswerChange}
              />
            )}

            {isReadingComprehension && (
              <ReadingComprehensionPart
                questions={exercise.questions}
                questionsRef={questionsRef}
                userAnswers={userAnswers}
                result={result}
                onAnswerChange={handleAnswerChange}
              />
            )}

            {isGappedText && (
              <ReadingGappedTextPart
                sentences={exercise.sentences}
                sentencesRef={sentencesRef}
                userAnswers={userAnswers}
                result={result}
                onAnswerChange={handleAnswerChange}
              />
            )}

            {isMultipleMatching && (
              <ReadingMatchingPart
                textSections={exercise.text_sections}
                statements={exercise.statements}
                sectionRef={sectionRef}
                activeSectionTab={activeSectionTab}
                onChangeSectionTab={setActiveSectionTab}
                userAnswers={userAnswers}
                result={result}
                onAnswerChange={handleAnswerChange}
              />
            )}

            <ReadingSubmitFooter
              result={result}
              submitting={submitting}
              hasAnswers={Object.keys(userAnswers).length > 0}
              onSubmit={handleSubmit}
              onNext={() => loadExercise(mode)}
            />
          </div>
        )}
      </div>
    </ExamLayout>
  );
}
