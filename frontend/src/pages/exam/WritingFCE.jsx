import { useNavigate } from 'react-router-dom';
import { useWritingFCE } from '../../hooks/exam/useWritingFCE';
import ExamLayout from '../../components/exam/ExamLayout';
import ExamHeader from '../../components/exam/ExamHeader';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import WritingHeaderControls from '../../components/exam/writing/WritingHeaderControls';
import WritingPromptCard from '../../components/exam/writing/WritingPromptCard';
import WritingEditorBox from '../../components/exam/writing/WritingEditorBox';
import WritingEvaluationResult from '../../components/exam/writing/WritingEvaluationResult';

export default function WritingFCE() {
  const navigate = useNavigate();
  const {
    part,
    formatType,
    setFormatType,
    loadingPrompt,
    promptData,
    text,
    setText,
    evaluating,
    evaluation,
    viewMode,
    setViewMode,
    errorLogs,
    loadingErrors,
    wordCount,
    isWordCountValid,
    selectPart,
    switchToErrorsMode,
    loadPrompt,
    handleEvaluate
  } = useWritingFCE();

  return (
    <ExamLayout>
      <ExamHeader
        onBack={() => navigate('/app/exam')}
        title={
          <>
            Writing Paper · <span className="text-[#00c3ff]">Part {part}</span>
          </>
        }
      >
        <WritingHeaderControls
          viewMode={viewMode}
          onSelectWriteMode={() => setViewMode('write')}
          onSelectErrorsMode={switchToErrorsMode}
          part={part}
          onSelectPart={selectPart}
          formatType={formatType}
          onChangeFormat={setFormatType}
        />
      </ExamHeader>

      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-6">
        {viewMode === 'errors' ? (
          <ErrorReviewPanel
            title="Writing FCE · Recorded Errors"
            subtitle="All grammar, spelling, and missed recommended vocabulary items logged from your Writing FCE evaluations."
            errors={errorLogs}
            loading={loadingErrors}
            emptyTitle="No recorded Writing FCE errors yet"
            emptyMessage="Submit an essay or Part 2 writing for AI assessment to see specific mistakes and missed vocabulary tracked here."
            getPrompt={(log) => log.word_name || `Mistake #${log.id}`}
            getCategory={(log) => log.error_category}
          />
        ) : loadingPrompt ? (
          <div className="py-24 text-center text-gray-400 space-y-3">
            <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Preparing official Cambridge prompt and vocabulary...</p>
          </div>
        ) : !promptData ? (
          <div className="p-12 text-center text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
            No writing prompt found.
          </div>
        ) : (
          <div className="space-y-6">
            <WritingPromptCard promptData={promptData} currentText={text} />

            <WritingEditorBox
              text={text}
              onChangeText={setText}
              wordCount={wordCount}
              isWordCountValid={isWordCountValid}
              evaluating={evaluating}
              onEvaluate={handleEvaluate}
            />

            <WritingEvaluationResult
              evaluation={evaluation}
              part={part}
              formatType={formatType}
              onSelectPart={selectPart}
              onLoadPrompt={loadPrompt}
            />
          </div>
        )}
      </div>
    </ExamLayout>
  );
}
