import { FaCheckCircle } from 'react-icons/fa';
import ExamLayout from '../../components/exam/ExamLayout';
import { ListeningExamProvider } from '../../components/exam/listening/ListeningExamContext';
import ListeningHeader from '../../components/exam/listening/ListeningHeader';
import ListeningStartPanel from '../../components/exam/listening/ListeningStartPanel';
import ListeningExerciseBanner from '../../components/exam/listening/ListeningExerciseBanner';
import MasterAudioPlayer from '../../components/exam/listening/MasterAudioPlayer';
import QuestionStepper from '../../components/exam/listening/QuestionStepper';
import QuestionNav from '../../components/exam/listening/QuestionNav';
import ListeningPart1 from '../../components/exam/listening/parts/ListeningPart1';
import ListeningPart2 from '../../components/exam/listening/parts/ListeningPart2';
import ListeningPart3 from '../../components/exam/listening/parts/ListeningPart3';
import ListeningPart4 from '../../components/exam/listening/parts/ListeningPart4';
import ListeningResultsPanel from '../../components/exam/listening/ListeningResultsPanel';
import { useListeningExercise } from '../../hooks/exam/useListeningExercise';

export default function ListeningExercise() {
  const exam = useListeningExercise();
  const {
    mode,
    started,
    loading,
    exercise,
    userAnswers,
    submitting,
    result,
    handleSubmit
  } = exam;

  return (
    <ListeningExamProvider value={exam}>
      <ExamLayout>
        <ListeningHeader />

        <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-8">
          {!started ? (
            <ListeningStartPanel />
          ) : loading ? (
            <div className="py-24 text-center text-gray-400 space-y-3">
              <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm">
                Loading Listening Part {exam.partNumber} ({mode === 'ai' ? 'Generating with AI...' : mode === 'errors' ? 'Searching previous errors in this section...' : 'Fetching from bank'})...
              </p>
            </div>
          ) : !exercise ? (
            <div className="p-12 text-center text-slate-400 bg-slate-900/50 rounded-2xl border border-slate-800">
              {mode === 'errors' ? 'No registered errors found for this listening part yet. Good job!' : 'No listening exercise available.'}
            </div>
          ) : (
            <div className="space-y-8">
              <ListeningExerciseBanner />
              <MasterAudioPlayer />
              <QuestionStepper />

              <ListeningPart1 />
              <ListeningPart2 />
              <ListeningPart3 />
              <ListeningPart4 />

              <QuestionNav />

              {!result && (
                <div className="flex justify-end pt-4">
                  <button
                    disabled={submitting || Object.keys(userAnswers).length === 0}
                    onClick={handleSubmit}
                    className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {submitting ? 'Scoring Answers...' : 'Submit Listening Answers'}
                    <FaCheckCircle />
                  </button>
                </div>
              )}

              <ListeningResultsPanel />
            </div>
          )}
        </div>
      </ExamLayout>
    </ListeningExamProvider>
  );
}
