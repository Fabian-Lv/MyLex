import React from 'react';
import { FaDatabase, FaPlay } from 'react-icons/fa';
import { GiParrotHead } from 'react-icons/gi';
import ErrorReviewPanel from '../../common/ErrorReviewPanel';
import aiSvg from '../../../assets/icons/AI.svg';
import { useListeningExam } from './ListeningExamContext';

function errorPrompt(log, partNumber) {
  const fc = log.exercise_data?.full_content;
  const failedItem = log.exercise_data?.failed_item;
  if (partNumber === 1 && fc?.extracts && failedItem) {
    const found = fc.extracts.find((e) => String(e.number) === String(failedItem));
    if (found?.question) return found.question;
  }
  if (partNumber === 4 && fc?.questions && failedItem) {
    const found = fc.questions.find((q) => String(q.number) === String(failedItem));
    if (found?.question) return found.question;
  }
  return fc?.title || `Listening Part ${partNumber}`;
}

export default function ListeningStartPanel() {
  const { partNumber, mode, setMode, errorLogs, loadingErrors, loadExercise } = useListeningExam();

  if (mode === 'errors') {
    return (
      <ErrorReviewPanel
        title={`Listening Part ${partNumber} · Recorded Errors`}
        subtitle="Review mistakes logged in this listening section or retry an exercise where errors occurred."
        errors={errorLogs}
        loading={loadingErrors}
        emptyTitle={`No recorded errors found for Listening Part ${partNumber}`}
        emptyMessage="Complete listening exercises to track auditory or comprehension errors here."
        ctaLabel="Retry Failed Exercise"
        onPracticeErrors={() => loadExercise('errors')}
        hideAnswers={partNumber === 1 || partNumber === 3 || partNumber === 4}
        getPrompt={(log) => errorPrompt(log, partNumber)}
        getCategory={(log) => log.error_category}
        getItemLabel={(log) => log.exercise_data?.failed_item ? `Item ${log.exercise_data.failed_item}` : null}
      />
    );
  }

  return (
    <div className="p-8 md:p-12 rounded-3xl bg-slate-900/80 border border-[#00c3ff]/30 text-center space-y-5 shadow-xl">
      <span className="inline-block px-3 py-1 rounded-full bg-[#00c3ff]/15 text-[#00c3ff] text-[11px] font-black uppercase tracking-wider border border-[#00c3ff]/30">
        {mode === 'ai' ? 'AI Custom Generation' : 'Adaptive Bank Selection'}
      </span>
      <h2 className="text-2xl font-black text-white">
        Listening Paper · Part {partNumber}
      </h2>
      <p className="text-xs md:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
        {mode === 'ai'
          ? 'Creating with AI generates a personalized listening exercise focused on your weak words and past mistakes.'
          : 'Bank mode selects an exercise from our curated question bank, prioritizing areas where you had previous errors.'}
      </p>

      <div className="flex justify-center">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-700">
          <button
            type="button"
            onClick={() => setMode('bank')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              mode === 'bank'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaDatabase /> Bank
          </button>
          <button
            type="button"
            onClick={() => setMode('ai')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              mode === 'ai'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GiParrotHead className="text-sm" /> AI Custom
          </button>
        </div>
      </div>
      <div className="flex justify-center items-center pt-2">
        <button
          onClick={() => loadExercise(mode)}
          className={`relative overflow-visible py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all inline-flex items-center gap-2 cursor-pointer ${
            mode === 'ai' ? 'pl-14 pr-7' : 'px-7'
          }`}
        >
          {mode === 'ai' && (
            <img
              src={aiSvg}
              alt="AI"
              className="absolute -left-1 -top-3.5 w-14 h-14 object-contain drop-shadow-[0_4px_10px_rgba(0,195,255,0.45)] pointer-events-none select-none"
            />
          )}
          <FaPlay />
          <span>{mode === 'ai' ? 'Generate' : `Start Part ${partNumber}`}</span>
        </button>
      </div>
    </div>
  );
}
