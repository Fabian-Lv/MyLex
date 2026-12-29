import { useStudyMap } from '../../hooks/dashboard/useStudyMap';
import StudyMapHeader from '../../components/dashboard/studyMap/StudyMapHeader';
import StudyMapSlideStage from '../../components/dashboard/studyMap/StudyMapSlideStage';
import StudyMapFooter from '../../components/dashboard/studyMap/StudyMapFooter';
import { studyMapSlides } from '../../components/dashboard/studyMap/slides';

export default function StudyMapPage() {
  const {
    navigate,
    currentSlide,
    setCurrentSlide,
    isFullscreen,
    toggleFullscreen,
    handleNext,
    handlePrev,
    progressPercent
  } = useStudyMap(studyMapSlides.length);

  return (
    <div className={`min-h-screen bg-[#071320] text-white font-sans flex flex-col justify-between relative overflow-hidden select-none ${isFullscreen ? 'p-6 md:p-12' : 'pb-12'}`}>
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      <StudyMapHeader
        onBack={() => navigate('/app/dashboard')}
        currentSlide={currentSlide}
        totalSlides={studyMapSlides.length}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        progressPercent={progressPercent}
      />

      <StudyMapSlideStage
        slide={studyMapSlides[currentSlide]}
        onNavigate={navigate}
      />

      <StudyMapFooter
        slides={studyMapSlides}
        currentSlide={currentSlide}
        onSelectSlide={setCurrentSlide}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </div>
  );
}
