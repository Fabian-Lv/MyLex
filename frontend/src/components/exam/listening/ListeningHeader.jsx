import React from 'react';
import { FaDatabase, FaRedo } from 'react-icons/fa';
import { GiParrotHead } from 'react-icons/gi';
import ExamHeader from '../ExamHeader';
import { useListeningExam } from './ListeningExamContext';

export default function ListeningHeader() {
  const { navigate, partNumber, mode, setMode, stopAudio } = useListeningExam();

  return (
    <ExamHeader
      onBack={() => {
        stopAudio();
        navigate('/app/exam');
      }}
      title={<>Listening Paper · <span className="text-[#00c3ff]">Part {partNumber}</span></>}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-700">
          <button
            onClick={() => setMode('bank')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              mode === 'bank'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaDatabase /> Bank
          </button>
          <button
            onClick={() => setMode('ai')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              mode === 'ai'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GiParrotHead className="text-sm" /> AI Custom
          </button>
          <button
            onClick={() => setMode('errors')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              mode === 'errors'
                ? 'bg-[#00c3ff] text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-[#00c3ff]'
            }`}
          >
            <FaRedo /> Errors Review
          </button>
        </div>
      </div>
    </ExamHeader>
  );
}
