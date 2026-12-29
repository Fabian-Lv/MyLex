import TransformationExercise from '../TransformationExercise';
import FillBlankExercise from '../FillBlankExercise';
import MultipleChoiceExercise from '../MultipleChoiceExercise';
import MatchingExercise from '../MatchingExercise';
import SentenceOrderingExercise from '../SentenceOrderingExercise';

export default function GrammarExerciseRenderer({ exercise, onComplete }) {
  if (exercise.validation_type === 'skip') {
    return (
      <div className="text-center">
        <p className="text-xl text-[#a0a0a0] mb-8">{exercise.instruction}</p>
        <button
          onClick={() => onComplete(true)}
          className="px-8 py-4 bg-[#00c3ff]/20 hover:bg-[#00c3ff]/30 border border-[#00c3ff] text-[#00c3ff] rounded-full font-bold uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(0,195,255,0.3)]"
        >
          Continue
        </button>
      </div>
    );
  }

  switch (exercise.dynamic) {
    case 'transformation':
      return <TransformationExercise exercise={exercise} onComplete={onComplete} />;
    case 'fill_in_blank':
    case 'fill_in_auxiliaries':
      return <FillBlankExercise exercise={exercise} onComplete={onComplete} />;
    case 'multiple_choice':
      return <MultipleChoiceExercise exercise={exercise} onComplete={onComplete} />;
    case 'matching':
      return <MatchingExercise exercise={exercise} onComplete={onComplete} />;
    case 'sentence_ordering':
      return <SentenceOrderingExercise exercise={exercise} onComplete={onComplete} />;
    default:
      return <p className="text-red-500">Unsupported dynamic: {exercise.dynamic}</p>;
  }
}
