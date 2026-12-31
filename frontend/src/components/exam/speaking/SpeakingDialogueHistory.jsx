import { FaVolumeUp, FaStop } from 'react-icons/fa';
import TalkingAvatar from '../../common/TalkingAvatar';
import thinkingSvg from '../../../assets/icons/thinking.svg';

export default function SpeakingDialogueHistory({
  partNumber,
  chatHistory,
  isPartnerSpeaking,
  partnerLoading,
  debatePhase,
  options,
  coveredOptions,
  decisionQuestion,
  onPlayTurnAudio,
  onStopPartnerAudio,
  onAdvanceToDecisionPhase
}) {
  if (partNumber < 3 || chatHistory.length === 0) return null;

  const canAdvanceToDecision =
    debatePhase === 'discussion' &&
    options.length > 0 &&
    (coveredOptions.length >= options.length || chatHistory.length >= options.length);

  return (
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
                        onClick={() => onPlayTurnAudio(msg.text, msg.audioUrl || null)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00c3ff] hover:underline cursor-pointer"
                      >
                        <FaVolumeUp /> Listen
                      </button>
                      {isPartnerSpeaking && (
                        <button
                          type="button"
                          onClick={onStopPartnerAudio}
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

      {canAdvanceToDecision && (
        <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-slate-300">
            {coveredOptions.length >= options.length
              ? `All ${options.length} options covered! Ready for the final decision question.`
              : `Discussion ideas covered (${chatHistory.length}/${options.length + 1} turns). Ready for the final decision question?`}
          </span>
          <button
            type="button"
            onClick={onAdvanceToDecisionPhase}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00c3ff] to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all cursor-pointer shrink-0"
          >
            Next Phase: Final Decision →
          </button>
        </div>
      )}

      {debatePhase === 'decision' && decisionQuestion && (
        <div className="p-4 rounded-2xl bg-[#00c3ff]/10 border border-[#00c3ff]/40 space-y-1">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#00c3ff]">
            Phase 2 · Final Decision Question
          </span>
          <p className="text-sm md:text-base font-bold text-white">{decisionQuestion}</p>
        </div>
      )}
    </div>
  );
}
