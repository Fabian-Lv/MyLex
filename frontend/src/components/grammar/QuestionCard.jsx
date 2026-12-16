import React, { useState } from 'react';
import { FaLightbulb, FaCheck, FaTimes } from 'react-icons/fa';

export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  userAnswer = '',
  onChangeAnswer,
  resultFeedback = null, // { is_correct: bool, correct_answer: str, explanation: str }
  disabled = false
}) {
  const [showHint, setShowHint] = useState(false);

  if (!question) return null;

  const isMultipleChoice = question.question_type === 'multiple_choice';
  const isKeyWordTransformation = question.question_type === 'key_word_transformation';

  return (
    <div className="p-6 rounded-2xl bg-[#0f172a]/80 border border-slate-700/60 shadow-xl space-y-5 transition-all">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-[#00c3ff]/10 text-[#00c3ff] text-xs font-extrabold uppercase tracking-wider border border-[#00c3ff]/30">
            {question.question_type.replace(/_/g, ' ')}
          </span>
          <span className="text-xs text-slate-400 font-bold">
            Question {questionNumber} of {totalQuestions}
          </span>
        </div>
        {question.hint && (
          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="flex items-center gap-1.5 text-xs text-[#00c3ff] hover:text-cyan-300 font-semibold transition-colors"
          >
            <FaLightbulb />
            <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
          </button>
        )}
      </div>

      {/* Hint Alert */}
      {showHint && question.hint && (
        <div className="p-3 rounded-xl bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-slate-200 text-xs flex items-start gap-2">
          <FaLightbulb className="text-[#00c3ff] mt-0.5 shrink-0" />
          <span><strong className="text-white">Hint:</strong> {question.hint}</span>
        </div>
      )}

      {/* Stem / Prompt */}
      <div className="text-base md:text-lg text-white font-medium whitespace-pre-line leading-relaxed">
        {question.stem}
      </div>

      {/* Input / Choice Section */}
      {isMultipleChoice ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {question.options?.map((opt, oIdx) => {
            const letter = opt.charAt(0);
            const isSelected = userAnswer === letter || userAnswer === opt;
            let btnStyle = 'border-slate-700 hover:border-[#00c3ff]/50 bg-slate-800/40 text-slate-200';

            if (isSelected) {
              btnStyle = 'border-[#00c3ff] bg-[#00c3ff]/20 text-white shadow-[0_0_15px_rgba(0,195,255,0.2)] font-semibold';
            }

            if (resultFeedback) {
              const isCorrectOpt =
                resultFeedback.correct_answer === letter ||
                resultFeedback.correct_answer.startsWith(letter);

              if (isCorrectOpt) {
                btnStyle = 'border-emerald-500 bg-emerald-950/40 text-emerald-200 font-bold';
              } else if (isSelected && !resultFeedback.is_correct) {
                btnStyle = 'border-rose-500 bg-rose-950/40 text-rose-200';
              }
            }

            return (
              <button
                key={oIdx}
                type="button"
                disabled={disabled}
                onClick={() => onChangeAnswer(letter)}
                className={`p-3.5 rounded-xl border text-left text-sm transition-all flex items-center justify-between ${btnStyle}`}
              >
                <span>{opt}</span>
                {isSelected && <span className="w-2 h-2 rounded-full bg-[#00c3ff]" />}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="pt-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Your Answer {isKeyWordTransformation && '(2 to 5 words)'}:
          </label>
          <input
            type="text"
            disabled={disabled}
            value={userAnswer}
            onChange={(e) => onChangeAnswer(e.target.value)}
            placeholder="Type your answer here..."
            className={`w-full px-4 py-3 rounded-xl bg-slate-800/80 border text-white placeholder-slate-500 focus:outline-none transition-all ${
              resultFeedback
                ? resultFeedback.is_correct
                  ? 'border-emerald-500 bg-emerald-950/20'
                  : 'border-rose-500 bg-rose-950/20'
                : 'border-slate-700 focus:border-[#00c3ff] focus:ring-1 focus:ring-[#00c3ff]'
            }`}
          />
        </div>
      )}

      {/* Result & Explanation Feedback */}
      {resultFeedback && (
        <div
          className={`p-4 rounded-xl text-sm border space-y-1.5 ${
            resultFeedback.is_correct
              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            {resultFeedback.is_correct ? (
              <>
                <FaCheck className="text-emerald-400" />
                <span>Correct!</span>
              </>
            ) : (
              <>
                <FaTimes className="text-rose-400" />
                <span>Incorrect — Correct answer: <span className="underline font-extrabold text-white">{resultFeedback.correct_answer}</span></span>
              </>
            )}
          </div>
          {resultFeedback.explanation && (
            <p className="text-xs text-slate-300 pt-1">
              {resultFeedback.explanation}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
