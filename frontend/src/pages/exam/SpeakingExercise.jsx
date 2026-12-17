import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GrPrevious } from 'react-icons/gr';
import {
  FaMicrophone,
  FaStop,
  FaPlay,
  FaCheckCircle,
  FaLightbulb,
  FaVolumeUp,
  FaComments,
  FaRedo,
  FaExclamationTriangle,
  FaUserCircle
} from 'react-icons/fa';
import mylexLogo from '../../assets/icons/logo.png';
import ErrorReviewPanel from '../../components/common/ErrorReviewPanel';
import TalkingAvatar from '../../components/common/TalkingAvatar';
import thinkingSvg from '../../assets/icons/thinking.svg';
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
    images,
    options,
    isRecording,
    recordingSeconds,
    audioBlob,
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
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      {/* Background Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex flex-col md:flex-row items-center justify-between px-4 md:px-12 pt-4 md:pt-8 pb-4 border-b border-[#00c3ff]/20 backdrop-blur-md sticky top-0 bg-[#071320]/80 gap-3">
        <div className="flex w-full md:w-auto justify-between items-center">
          <button
            onClick={() => navigate('/app/exam')}
            className="group flex items-center text-[#a0a0a0] hover:text-[#00c3ff] transition-colors font-bold uppercase tracking-widest text-[10px] md:text-xs"
          >
            <GrPrevious className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Exam Menu
          </button>
        </div>

        <div className="flex items-center gap-3">
          <h1 className="text-lg md:text-xl font-extrabold text-white flex items-center gap-2">
            Speaking Test · <span className="text-[#00c3ff]">Part {partNumber >= 3 ? '3 & 4' : partNumber}</span>
          </h1>
        </div>

        <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-700">
          <button
            onClick={() => setViewMode('practice')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'practice' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-white'
            }`}
          >
            Practice
          </button>
          <button
            onClick={() => {
              setViewMode('errors');
              loadSpeakingErrors();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'errors' ? 'bg-[#00c3ff] text-slate-950 font-black' : 'text-slate-400 hover:text-[#00c3ff]'
            }`}
          >
            <FaExclamationTriangle className="text-[10px]" /> My Errors
          </button>
        </div>
      </header>

      {/* Main Content */}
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
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 md:p-10 rounded-3xl bg-slate-900/90 border border-[#00c3ff]/30 shadow-2xl text-center space-y-6"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-[#00c3ff]/10 border border-[#00c3ff]/30 text-xs uppercase font-extrabold tracking-widest text-[#00c3ff]">
              Parts 3 &amp; 4 · Collaborative Task &amp; Discussion
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">
              Ready to Start Your Collaborative Debate?
            </h2>
            <p className="text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              Press Start to read the discussion options and decide who speaks first.
            </p>

            <div>
              <button
                type="button"
                onClick={handleStartDebate}
                disabled={!prompt}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_20px_rgba(0,195,255,0.35)] transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <FaPlay />
                <span>Start</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <>
        {/* Prompt Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 md:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#00c3ff]">
              {partNumber === 1 && 'Part 1: Interview (2 mins)'}
              {partNumber === 2 && 'Part 2: Long Turn & Photo Comparison (4 mins)'}
              {partNumber >= 3 && 'Parts 3 & 4: Collaborative Task & Discussion'}
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white leading-snug">
            {prompt}
          </h2>

          {/* Part 2: Photo Comparison Cards */}
          {partNumber === 2 && images.image1 && images.image2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950/60 shadow-lg group">
                <img
                  src={images.image1}
                  alt="Candidate Photo 1"
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="p-3 text-center text-xs font-bold text-slate-300">
                  Photograph A
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950/60 shadow-lg group">
                <img
                  src={images.image2}
                  alt="Candidate Photo 2"
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="p-3 text-center text-xs font-bold text-slate-300">
                  Photograph B
                </div>
              </div>
            </div>
          )}

          {/* Part 3: Collaborative Diagram Options */}
          {partNumber >= 3 && options.length > 0 && (
            <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#00c3ff]">
                Options to Discuss:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {options.map((opt, oIdx) => {
                  const isCovered = coveredOptions.includes(opt);
                  return (
                    <div
                      key={oIdx}
                      className={`p-4 md:p-5 rounded-2xl border text-sm md:text-base font-bold shadow-md flex items-center justify-between gap-3 transition-all ${
                        isCovered
                          ? 'bg-emerald-950/50 border-emerald-500 text-emerald-300'
                          : 'bg-slate-900/90 border-[#00c3ff]/25 text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`font-black ${isCovered ? 'text-emerald-400' : 'text-[#00c3ff]'}`}>
                          {oIdx + 1}.
                        </span>
                        <span>{opt}</span>
                      </div>
                      {isCovered && <FaCheckCircle className="text-emerald-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>

        {/* Choose who speaks first after reading the options (Parts 3 & 4) */}
        {partNumber >= 3 && !hasChosenStarter && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-2xl bg-slate-900/90 border border-[#00c3ff]/30 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div>
              <h3 className="text-sm md:text-base font-extrabold text-white">
                Who should start the conversation?
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Read the options above, then let the AI partner open or record your first turn.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handlePartnerSpeaksFirst}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer inline-flex items-center gap-2.5"
              >
                <img src={mylexLogo} alt="MyLex" className="w-6 h-6 object-contain rounded-md bg-slate-950/15 p-0.5" />
                <span>Let Partner Speak First</span>
              </button>
              <button
                type="button"
                onClick={handleUserSpeaksFirst}
                className="px-5 py-2.5 rounded-xl bg-slate-800 border border-[#00c3ff]/40 text-[#00c3ff] hover:bg-[#00c3ff]/10 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-2.5"
              >
                {user?.profile?.avatar_url || user?.avatar ? (
                  <img
                    src={user.profile?.avatar_url || user.avatar}
                    alt={user?.name || 'User'}
                    className="w-6 h-6 rounded-full object-cover border border-[#00c3ff]/50"
                  />
                ) : (
                  <FaUserCircle className="w-5 h-5 text-[#00c3ff]" />
                )}
                <span>I&apos;ll Speak First</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Collaborative Dialogue History (Parts 3 & 4) */}
        {partNumber >= 3 && chatHistory.length > 0 && (
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {chatHistory.map((msg, mIdx) => {
                const isUser = msg.speaker === 'You';
                return (
                  <div
                    key={mIdx}
                    className={`flex ${isUser ? 'justify-end' : 'items-start gap-4'}`}
                  >
                    {!isUser && (
                      <TalkingAvatar isTalking={isPartnerSpeaking} className="w-16 h-16 md:w-20 md:h-20 mt-4" />
                    )}
                    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1 mb-1">
                        {msg.speaker}
                      </span>
                      <div
                        className={`p-4 rounded-2xl text-sm md:text-base max-w-xl leading-relaxed ${
                          isUser
                            ? 'bg-[#00c3ff]/20 border border-[#00c3ff]/40 text-white rounded-tr-none'
                            : 'bg-slate-800 border border-slate-700 text-slate-100 rounded-tl-none'
                        }`}
                      >
                        <p>{msg.text}</p>
                        {!isUser && (
                          <div className="mt-2.5 flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => playPartnerTurnAudio(msg.text, msg.audioUrl || null)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00c3ff] hover:underline cursor-pointer"
                            >
                              <FaVolumeUp /> Listen
                            </button>
                            {isPartnerSpeaking && (
                              <button
                                type="button"
                                onClick={stopPartnerAudio}
                                className="inline-flex items-center gap-1 text-xs font-bold text-rose-400 hover:underline cursor-pointer"
                              >
                                <FaStop className="text-[10px]" /> Stop
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {partnerLoading && (
                <div className="flex items-start gap-4">
                  <img
                    src={thinkingSvg}
                    alt="Thinking..."
                    className="w-16 h-16 md:w-20 md:h-20 mt-4 rounded-2xl border border-[#00c3ff]/40 shadow-[0_0_16px_rgba(0,195,255,0.2)] object-cover shrink-0"
                  />
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1 mb-1">
                      Partner (AI Candidate)
                    </span>
                    <div className="px-5 py-4 rounded-2xl rounded-tl-none bg-slate-800 border border-slate-700 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#00c3ff] animate-bounce [animation-delay:0ms]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#00c3ff] animate-bounce [animation-delay:150ms]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#00c3ff] animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Phase 1 -> Phase 2 (Decision Question) transition controls */}
            {partNumber >= 3 &&
              debatePhase === 'discussion' &&
              options.length > 0 &&
              (coveredOptions.length >= options.length || chatHistory.length >= options.length) && (
              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-slate-300">
                  {coveredOptions.length >= options.length
                    ? `All ${options.length} options covered! Ready for the final decision question.`
                    : `Discussion ideas covered (${chatHistory.length}/${options.length + 1} turns). Ready for the final decision question?`}
                </span>
                <button
                  type="button"
                  onClick={advanceToDecisionPhase}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer shrink-0"
                >
                  Next Phase: Final Decision →
                </button>
              </div>
            )}

            {partNumber >= 3 && debatePhase === 'decision' && decisionQuestion && (
              <div className="p-4 rounded-2xl bg-[#00c3ff]/10 border border-[#00c3ff]/40 space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#00c3ff]">
                  Phase 2 · Final Decision Question
                </span>
                <p className="text-sm md:text-base font-bold text-white">{decisionQuestion}</p>
              </div>
            )}
          </div>
        )}

        {/* Audio Recording Control Panel */}
        {(partNumber < 3 || hasChosenStarter) && (
        <div className="p-6 md:p-8 rounded-3xl bg-[#0f172a]/90 border border-slate-700/60 shadow-xl text-center space-y-6">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-white">Voice Response Recording</h3>
            <p className="text-xs text-slate-400">
              Speak clearly into your microphone. When finished, send it to Whisper AI for scoring and phonetic coaching.
            </p>
          </div>

          <div className="flex items-center justify-center gap-4">
            {!isRecording ? (
              <button
                onClick={startRecording}
                className="w-20 h-20 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center text-2xl shadow-[0_0_30px_rgba(225,29,72,0.4)] transition-all transform hover:scale-105 active:scale-95"
              >
                <FaMicrophone />
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="w-20 h-20 rounded-full bg-slate-900 border-2 border-rose-500 text-rose-500 flex flex-col items-center justify-center text-xl shadow-[0_0_30px_rgba(225,29,72,0.5)] animate-pulse"
              >
                <FaStop />
                <span className="text-xs font-mono font-bold mt-1">{recordingSeconds}s</span>
              </button>
            )}
          </div>

          {audioUrl && (
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <audio controls src={audioUrl} className="h-10" />
              <button
                disabled={transcribing || evaluating}
                onClick={handleTranscribeAndEvaluate}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-bold hover:brightness-110 shadow-[0_0_15px_rgba(0,195,255,0.3)] transition-all flex items-center gap-2 text-xs"
              >
                {transcribing || evaluating ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing Speech...</span>
                  </>
                ) : (
                  <>
                    <FaCheckCircle />
                    <span>Analyze with Examiner AI</span>
                  </>
                )}
              </button>
            </div>
          )}

          {transcription && partNumber < 3 && (
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-left text-sm text-slate-300">
              <span className="font-bold text-[#00c3ff] block text-xs uppercase tracking-wider mb-1">
                Whisper Transcription:
              </span>
              "{transcription}"
            </div>
          )}
        </div>
        )}

        {/* Inline Loading Animation while transcribing or requesting examiner feedback */}
        {(transcribing || evaluating) && (
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-[#00c3ff]/30 flex items-center justify-center gap-3 text-sm font-bold text-[#00c3ff] shadow-xl">
            <div className="w-5 h-5 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin" />
            <span>
              {transcribing
                ? 'Transcribing your audio...'
                : 'Generating Examiner AI feedback...'}
            </span>
          </div>
        )}

        {/* Examiner AI Feedback & Phonetic Coach */}
        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 md:p-8 rounded-3xl bg-slate-900/95 border border-[#00c3ff]/40 shadow-2xl space-y-6"
          >
            {isExerciseCompleted && (
              <div className="p-5 rounded-2xl bg-emerald-950/50 border border-emerald-500/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <FaCheckCircle className="text-emerald-400 text-2xl shrink-0" />
                  <div>
                    <h4 className="text-base md:text-lg font-black text-emerald-300">
                      Exercise Completed!
                    </h4>
                    <p className="text-xs md:text-sm text-slate-200">
                      You have finished both phases. Below are all the pronunciation and grammar mistakes detected across the entire exercise.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setupExercise(partNumber)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer shrink-0 inline-flex items-center gap-2"
                >
                  <FaRedo /> Practice Another Topic
                </button>
              </div>
            )}

            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-2xl font-extrabold text-white">Examiner Feedback</h3>
                <p className="text-xs md:text-sm text-slate-300 mt-1">{analysis.vocabulary_and_fluency}</p>
              </div>
              <div className="text-right shrink-0 whitespace-nowrap">
                <span className="text-xs uppercase font-extrabold text-slate-400 block">Score</span>
                <div className="text-3xl font-black text-[#00c3ff] whitespace-nowrap">
                  {analysis.score_estimate} / 5
                </div>
              </div>
            </div>

            {/* Spanish Phonetic Breakdown */}
            {(isExerciseCompleted ? sessionPronunciationTips : analysis.pronunciation_tips)?.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-bold uppercase tracking-wider text-[#00c3ff] flex items-center gap-2">
                  <FaVolumeUp />
                  <span>
                    {isExerciseCompleted
                      ? 'All Pronunciation Mistakes in This Exercise'
                      : 'Pronunciation Coaching (Spanish Phonetic Equivalent)'}
                  </span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(isExerciseCompleted ? sessionPronunciationTips : analysis.pronunciation_tips).map((pt, pIdx) => (
                    <div
                      key={pIdx}
                      className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-bold text-white text-base">&quot;{pt.word}&quot;</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#00c3ff]/20 text-[#00c3ff] font-mono font-bold text-xs border border-[#00c3ff]/40 flex items-center gap-1">
                            <FaVolumeUp className="text-xs" /> {pt.spanish_phonetic}
                          </span>
                        </div>
                        {pt.user_spoken && (
                          <p className="text-xs text-rose-300 mt-1.5">
                            <span className="font-bold text-rose-400">You said:</span> &quot;{pt.user_spoken}&quot;
                          </p>
                        )}
                        <p className="text-xs text-slate-300 mt-1.5">{pt.feedback}</p>
                      </div>

                      <button
                        onClick={() => playTTS(pt.word)}
                        className="mt-2 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <FaVolumeUp className="text-[#00c3ff]" /> Listen to Native British Audio
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Grammar Feedback */}
            {(isExerciseCompleted ? sessionGrammarErrors : analysis.grammar_feedback)?.length > 0 && (
              <div className="space-y-3 pt-2">
                <h4 className="text-base md:text-lg font-extrabold uppercase tracking-wider text-rose-400">
                  {isExerciseCompleted
                    ? 'All Grammar & Structure Adjustments in This Exercise:'
                    : 'Grammar & Structure Adjustments:'}
                </h4>
                <div className="space-y-3">
                  {(isExerciseCompleted ? sessionGrammarErrors : analysis.grammar_feedback).map((gf, gIdx) => (
                    <div key={gIdx} className="p-4 md:p-5 rounded-xl bg-slate-900 border border-slate-700 text-sm md:text-base space-y-2">
                      <div className="text-white">
                        <span className="font-bold text-rose-400">Spoken:</span> &quot;{gf.original}&quot;
                      </div>
                      <div className="text-white">
                        <span className="font-bold text-emerald-400">Natural Alternative:</span> &quot;{gf.correction}&quot;
                      </div>
                      {gf.explanation && (
                        <p className="text-slate-200 text-xs md:text-sm pt-2 border-t border-slate-700">
                          {gf.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
          </>
        )}
      </div>
    </div>
  );
}
