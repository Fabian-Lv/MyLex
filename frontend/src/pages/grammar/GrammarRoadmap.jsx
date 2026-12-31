import { useGrammarRoadmap } from '../../hooks/grammar/useGrammarRoadmap';
import GrammarHeader from '../../components/grammar/shared/GrammarHeader';
import RoadmapProgressCard from '../../components/grammar/roadmap/RoadmapProgressCard';
import RoadmapTopicCard from '../../components/grammar/roadmap/RoadmapTopicCard';

export default function GrammarRoadmap() {
  const { navigate, loading, topics, overallProgress } = useGrammarRoadmap();

  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      <GrammarHeader
        onBack={() => navigate('/app/grammar')}
        backLabel="Grammar Menu"
        title={
          <div className="flex items-center gap-3">
            <span>
              Grammar <span className="text-[#00c3ff]">Roadmap</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#00c3ff]/10 text-[#00c3ff] text-xs font-bold border border-[#00c3ff]/30">
              A1 → C2
            </span>
          </div>
        }
      />

      <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-8">
        <RoadmapProgressCard overallProgress={overallProgress} />

        {loading ? (
          <div className="py-20 text-center text-gray-400 space-y-3">
            <div className="w-10 h-10 border-2 border-[#00c3ff] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm">Loading roadmap curriculum...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {topics.map((topic, idx) => (
              <RoadmapTopicCard
                key={topic.topic_slug}
                topic={topic}
                index={idx}
                onSelect={(slug) => navigate(`/app/grammar/topic/${slug}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
