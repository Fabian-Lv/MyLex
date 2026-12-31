import { FaMicrophone, FaStop, FaCheckCircle } from 'react-icons/fa';

export default function SpeakingRecorderPanel({
  partNumber,
  isRecording,
  recordingSeconds,
  audioUrl,
  transcription,
  transcribing,
  evaluating,
  onStartRecording,
  onStopRecording,
  onAnalyze
}) {
  return (
    <>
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
              onClick={onStartRecording}
              className="w-20 h-20 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center text-2xl shadow-[0_0_30px_rgba(225,29,72,0.4)] transition-all transform hover:scale-105 active:scale-95"
            >
              <FaMicrophone />
            </button>
          ) : (
            <button
              onClick={onStopRecording}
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
              onClick={onAnalyze}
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
            &quot;{transcription}&quot;
          </div>
        )}
      </div>

      {(transcribing || evaluating) && (
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-[#00c3ff]/30 flex items-center justify-center gap-3 text-sm font-bold text-[#00c3ff] shadow-xl">
          <div className="w-5 h-5 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin" />
          <span>
            {transcribing ? 'Transcribing your audio...' : 'Generating Examiner AI feedback...'}
          </span>
        </div>
      )}
    </>
  );
}
