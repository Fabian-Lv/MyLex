import { motion } from 'framer-motion';
import { MdNotStarted } from 'react-icons/md';
import aiSvg from '../../../assets/icons/AI.svg';

export default function GrammarSetupForm({
  selectedLanguage,
  onChangeLanguage,
  topics,
  loadingTopics,
  selectedTopicIds,
  onToggleTopic,
  lists,
  selectedListIds,
  onToggleList,
  selectedMode,
  onSelectMode,
  aiLimit,
  onStart
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-6 mt-4"
    >
      <div className="bg-[#0e0c1d]/60 backdrop-blur-[20px] border border-[#00c3ff]/20 rounded-[30px] p-6 md:p-8 w-full shadow-2xl">
        <div className="mb-8">
          <h3 className="text-sm uppercase tracking-widest text-[#a0a0a0] font-bold mb-3">1. Language</h3>
          <select
            value={selectedLanguage}
            onChange={(e) => onChangeLanguage(e.target.value)}
            className="w-full md:w-1/2 bg-[#071320] border border-[#00c3ff]/30 rounded-xl p-3 text-white focus:outline-none focus:border-[#00c3ff]"
          >
            <option value="en">English</option>
          </select>
        </div>

        <div className="mb-8">
          <h3 className="text-sm uppercase tracking-widest text-[#a0a0a0] font-bold mb-3 flex items-center justify-between">
            2. Grammar Topic
            {loadingTopics && <span className="text-[10px] text-[#00c3ff]">Loading...</span>}
          </h3>
          <div className="flex flex-wrap gap-3">
            {topics.map((topic) => (
              <button
                key={topic.id}
                onClick={() => onToggleTopic(topic.id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all border ${
                  selectedTopicIds.includes(topic.id)
                    ? 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff] shadow-[0_0_15px_rgba(0,195,255,0.3)]'
                    : 'bg-[#071320] border-[#00c3ff]/20 text-[#a0a0a0] hover:border-[#00c3ff]/50 hover:text-white'
                }`}
              >
                {topic.title}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-sm uppercase tracking-widest text-[#a0a0a0] font-bold mb-3 flex items-center justify-between">
            <span>
              3. Vocabulary List{' '}
              <span className="text-xs text-[#00c3ff]/70 normal-case">
                (Optional - general bank used if none selected)
              </span>
            </span>
          </h3>
          {lists.length === 0 ? (
            <p className="text-[#a0a0a0] italic text-sm">
              No lists found. Go add some words first, or continue without lists to use predefined exercises.
            </p>
          ) : (
            <div className="flex flex-wrap gap-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {lists.map((list) => (
                <button
                  key={list.id}
                  onClick={() => onToggleList(list.id)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-all border ${
                    selectedListIds.includes(list.id)
                      ? 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff] shadow-[0_0_15px_rgba(0,195,255,0.3)]'
                      : 'bg-[#071320] border-[#00c3ff]/20 text-[#a0a0a0] hover:border-[#00c3ff]/50 hover:text-white'
                  }`}
                >
                  {list.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mb-10">
          <h3 className="text-sm uppercase tracking-widest text-[#a0a0a0] font-bold mb-3">4. Practice Mode</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              onClick={() => onSelectMode('no_ai')}
              className={`p-5 rounded-[20px] border cursor-pointer transition-all ${
                selectedMode === 'no_ai'
                  ? 'bg-[#00c3ff]/10 border-[#00c3ff] shadow-[0_0_20px_rgba(0,195,255,0.2)]'
                  : 'bg-[#071320]/80 border-[#00c3ff]/20 hover:border-[#00c3ff]/50'
              }`}
            >
              <h4 className={`text-lg font-bold mb-1 ${selectedMode === 'no_ai' ? 'text-[#00c3ff]' : 'text-white'}`}>
                Standard Mode
              </h4>
              <p className="text-xs text-[#a0a0a0]">
                Traditional practice based on your vocabulary (limited) and predefined exercises.
              </p>
            </div>

            <div
              onClick={() => onSelectMode('ai')}
              className={`p-5 rounded-[20px] border cursor-pointer transition-all relative overflow-hidden ${
                selectedMode === 'ai'
                  ? 'bg-[#00c3ff]/10 border-[#00c3ff] shadow-[0_0_20px_rgba(0,195,255,0.2)]'
                  : 'bg-[#071320]/80 border-[#00c3ff]/20 hover:border-[#00c3ff]/50'
              }`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#00c3ff]/10 rounded-full blur-[40px] pointer-events-none" />
              <div className="flex items-center justify-between gap-3 mb-1">
                <h4 className={`text-lg font-bold ${selectedMode === 'ai' ? 'text-[#00c3ff]' : 'text-white'}`}>
                  Creative Mode (AI)
                </h4>
              </div>
              <p className="text-xs text-[#a0a0a0] mb-2">
                Dynamic and intelligent exercises generated by AI tailored to your vocabulary.
              </p>
              <span className="inline-block bg-[#00c3ff]/20 text-[#00c3ff] text-[10px] px-2 py-1 rounded font-bold">
                Limit: {aiLimit}
              </span>
            </div>
          </div>
        </div>

        <button
          disabled={selectedTopicIds.length === 0}
          onClick={onStart}
          className={`relative overflow-visible w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-[#00c3ff]/10 to-[#00c3ff]/10 border border-[#00c3ff]/50 text-[#00c3ff] hover:from-[#00c3ff]/20 hover:to-[#00c3ff]/20 shadow-[0_0_20px_rgba(0,195,255,0.2)] font-bold uppercase tracking-wider rounded-full transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
            selectedMode === 'ai' ? 'pl-16 pr-6' : 'px-6'
          }`}
        >
          {selectedMode === 'ai' ? (
            <img
              src={aiSvg}
              alt="AI"
              className="absolute left-4 -top-4 w-16 h-16 object-contain drop-shadow-[0_4px_12px_rgba(0,195,255,0.45)] pointer-events-none select-none"
            />
          ) : (
            <MdNotStarted size={22} />
          )}
          <span>{selectedMode === 'ai' ? 'Generate' : 'Start'}</span>
        </button>
      </div>
    </motion.div>
  );
}
