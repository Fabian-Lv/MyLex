import { useNavigate } from 'react-router-dom';
import ExamLayout from '../../components/exam/ExamLayout';
import ExamHeader from '../../components/exam/ExamHeader';
import ExamSectionCard from '../../components/exam/menu/ExamSectionCard';
import { examSections } from '../../components/exam/menu/examSections';

export default function ExamMenu() {
  const navigate = useNavigate();

  return (
    <ExamLayout>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />

      <ExamHeader
        onBack={() => navigate('/app/dashboard')}
        backLabel="Dashboard"
        title={
          <span className="drop-shadow-[0_0_10px_rgba(0,195,255,0.5)]">
            Cambridge B2 <span className="text-[#00c3ff]">First (FCE)</span> Practice
          </span>
        }
      >
        <div className="w-24 hidden md:block" />
      </ExamHeader>

      <div className="w-full max-w-5xl mx-auto px-4 md:px-8 py-8 relative z-10 space-y-8">
        <p className="text-sm text-gray-300 max-w-2xl leading-relaxed">
          Practice every section using curated questions from the database bank or generate adaptive exercises tailored to your vocabulary and error history.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {examSections.map((sec, idx) => (
            <ExamSectionCard
              key={sec.id}
              section={sec}
              index={idx}
              onNavigate={navigate}
            />
          ))}
        </div>

        <p className="text-[11px] text-slate-500 text-center pt-4 border-t border-white/5">
          Independent practice simulation modeled on B2 First formats. Not affiliated with, sponsored by, or endorsed by Cambridge University Press &amp; Assessment.
        </p>
      </div>
    </ExamLayout>
  );
}
