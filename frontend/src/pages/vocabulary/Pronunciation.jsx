import { useNavigate } from 'react-router-dom';
import { usePronunciation } from '../../hooks/vocabulary/usePronunciation';
import VocabularyHeader from '../../components/vocabulary/shared/VocabularyHeader';
import PronunciationCard from '../../components/vocabulary/pronunciation/PronunciationCard';

export default function Pronunciation() {
  const navigate = useNavigate();
  const {
    inputValue,
    setInputValue,
    audioLang,
    setAudioLang,
    isPlaying,
    handleVoice
  } = usePronunciation();

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-12">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full" />

      <VocabularyHeader
        onBack={() => navigate('/app/dashboard')}
        title={
          <>
            Exact <span className="text-[#00c3ff]">Pronunciation</span>
          </>
        }
      />

      <div className="w-full max-w-4xl mx-auto px-4 md:px-12 py-4 md:py-10 relative z-10 animate-fadeIn">
        <div className="text-center mb-10">
          <p className="text-[#a0a0a0] text-sm md:text-base max-w-2xl mx-auto font-medium">
            Type any word or phrase and hear its exact pronunciation in the language of your choice.
          </p>
        </div>

        <PronunciationCard
          inputValue={inputValue}
          onChangeInput={setInputValue}
          audioLang={audioLang}
          onChangeAudioLang={setAudioLang}
          isPlaying={isPlaying}
          onPlay={handleVoice}
        />
      </div>
    </div>
  );
}
