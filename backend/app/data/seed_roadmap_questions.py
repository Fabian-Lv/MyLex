"""
Seed questions for Grammar Roadmap Topics into grammar_topic_questions.
Can be executed standalone or imported.
"""
import os
import sys

# Ensure parent directory is in path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from sqlalchemy.orm import Session
from app.core.database import SessionLocal, Base, engine
from app.models.exam import GrammarTopicQuestion


SAMPLE_QUESTIONS = [
    # 1. Verb Tenses (verb_tenses)
    {
        "topic_slug": "verb_tenses",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "Water ________ at 100 degrees Celsius under standard atmospheric pressure.",
        "options": ["A: is boiling", "B: boils", "C: will boil", "D: has boiled"],
        "correct_answer": "B",
        "explanation": "Universal scientific facts and physical constants require the Present Simple ('boils').",
        "hint": "Think about scientific truths and permanence."
    },
    {
        "topic_slug": "verb_tenses",
        "question_type": "open_cloze",
        "level": "B2",
        "stem": "By the time the ambulance arrived, the paramedics realized the patient ________ already recovered consciousness.",
        "options": None,
        "correct_answer": "had",
        "explanation": "Past Perfect Simple ('had') is used to describe an event occurring prior to another past event ('arrived').",
        "hint": "Past of the past auxiliary."
    },
    {
        "topic_slug": "verb_tenses",
        "question_type": "key_word_transformation",
        "level": "B2",
        "stem": "I haven't visited Paris for three years.\nLAST\nIt is three years ________ Paris.",
        "options": None,
        "correct_answer": "since I last visited",
        "explanation": "The structure 'It is [time] since [subject] last [past simple]' maintains identical meaning.",
        "hint": "Use 2 to 5 words including LAST."
    },
    {
        "topic_slug": "verb_tenses",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "By 2030, scientists ________ a sustainable alternative to conventional aviation fuel.",
        "options": ["A: will develop", "B: will have developed", "C: are developing", "D: develop"],
        "correct_answer": "B",
        "explanation": "A deadline introduced by 'By + future date' mandates the Future Perfect Simple ('will have developed').",
        "hint": "Look at the future deadline marker 'By 2030'."
    },
    {
        "topic_slug": "verb_tenses",
        "question_type": "open_cloze",
        "level": "B2",
        "stem": "When my grandfather was young, he ________ walk five miles to school every morning.",
        "options": None,
        "correct_answer": "would",
        "explanation": "'Would' expresses repeated habitual past actions.",
        "hint": "Modal indicating repeated past routine."
    },

    # 2. Modals (modals)
    {
        "topic_slug": "modals",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "The streets are completely soaked with puddles. It ________ heavily during the night.",
        "options": ["A: must rain", "B: should have rained", "C: must have rained", "D: could rain"],
        "correct_answer": "C",
        "explanation": "'Must have + past participle' expresses high certainty deduction about a past action based on clear present evidence.",
        "hint": "Past deduction with physical proof."
    },
    {
        "topic_slug": "modals",
        "question_type": "open_cloze",
        "level": "B2",
        "stem": "Despite thick fog across the airfield, the pilot ________ to land the aircraft safely.",
        "options": None,
        "correct_answer": "managed",
        "explanation": "Specific one-time past achievements require 'managed to' or 'was able to', not 'could'.",
        "hint": "Verb meaning succeeded in spite of difficulty."
    },
    {
        "topic_slug": "modals",
        "question_type": "key_word_transformation",
        "level": "B2",
        "stem": "It was unnecessary for you to bring an umbrella because it didn't rain at all.\nBROUGHT\nYou ________ an umbrella as the weather remained fine.",
        "options": None,
        "correct_answer": "needn't have brought",
        "explanation": "'Needn't have done' is used when an action was performed but was in retrospect unnecessary.",
        "hint": "Did something that wasn't necessary."
    },

    # 3. Verb Patterns (verb_patterns)
    {
        "topic_slug": "verb_patterns",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "I will never forget ________ the Northern Lights for the first time in Tromsø.",
        "options": ["A: to see", "B: seeing", "C: seen", "D: saw"],
        "correct_answer": "B",
        "explanation": "'Forget + -ing' refers to the memory of a past event, whereas 'forget + to' means failing to perform a duty.",
        "hint": "Recalling an experience from the past."
    },
    {
        "topic_slug": "verb_patterns",
        "question_type": "word_formation",
        "level": "B2",
        "stem": "He showed great ________ in refusing to accept the bribe.\nDECIDE",
        "options": None,
        "correct_answer": "decisiveness",
        "explanation": "Transform root 'decide' into the abstract quality noun 'decisiveness'.",
        "hint": "Noun form of decide expressing quality."
    },

    # 4. Conditionals (conditionals)
    {
        "topic_slug": "conditionals",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "If I had taken your advice when I graduated, I ________ in this dead-end job today.",
        "options": ["A: would not be", "B: would not have been", "C: was not", "D: am not"],
        "correct_answer": "A",
        "explanation": "Mixed conditional: Past condition (3rd) resulting in a present ongoing consequence (2nd: 'would not be ... today').",
        "hint": "Past condition affecting present status."
    },
    {
        "topic_slug": "conditionals",
        "question_type": "open_cloze",
        "level": "B2",
        "stem": "It is high time you ________ studying seriously for the Cambridge B2 examination.",
        "options": None,
        "correct_answer": "started",
        "explanation": "'It's (high) time + subject + Past Simple' indicates an action that is overdue.",
        "hint": "Past simple after 'It is high time'."
    },

    # 5. Passive & Causative (passive_causative)
    {
        "topic_slug": "passive_causative",
        "question_type": "key_word_transformation",
        "level": "B2",
        "stem": "The dentist is examining Clara's teeth this afternoon.\nHAVING\nClara ________ by the dentist this afternoon.",
        "options": None,
        "correct_answer": "is having her teeth examined",
        "explanation": "Present continuous causative: 'is having + object + past participle'.",
        "hint": "Causative have in continuous form."
    },
    {
        "topic_slug": "passive_causative",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "The ancient cathedral ________ to have been constructed during the twelfth century.",
        "options": ["A: is believed", "B: believes", "C: was believing", "D: has believed"],
        "correct_answer": "A",
        "explanation": "Impersonal reporting passive structure: Subject + is believed + to have been + past participle.",
        "hint": "Passive reporting pattern with perfect infinitive."
    },

    # 6. Reported Speech (reported_speech)
    {
        "topic_slug": "reported_speech",
        "question_type": "key_word_transformation",
        "level": "B2",
        "stem": "'I didn't break the office photocopier,' insisted George.\nDENIED\nGeorge ________ the office photocopier.",
        "options": None,
        "correct_answer": "denied breaking",
        "explanation": "The reporting verb 'deny' takes a gerund (-ing): 'denied breaking'.",
        "hint": "Deny + gerund pattern."
    },
    {
        "topic_slug": "reported_speech",
        "question_type": "open_cloze",
        "level": "B2",
        "stem": "The flight attendant warned all passengers ________ to unfasten their seatbelts until the sign went off.",
        "options": None,
        "correct_answer": "not",
        "explanation": "Negative reported imperative: 'warned [object] not to [verb]'.",
        "hint": "Negative particle before infinitive."
    },

    # 7. Relative Clauses (relative_clauses)
    {
        "topic_slug": "relative_clauses",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "The senior diplomat to ________ the letter was addressed has not yet responded.",
        "options": ["A: who", "B: whom", "C: that", "D: which"],
        "correct_answer": "B",
        "explanation": "In formal English following a preposition, 'whom' is mandatory for persons.",
        "hint": "Object pronoun after fronted preposition 'to'."
    },
    {
        "topic_slug": "relative_clauses",
        "question_type": "open_cloze",
        "level": "B2",
        "stem": "The antique desk, ________ surface had been damaged by water, was painstakingly restored.",
        "options": None,
        "correct_answer": "whose",
        "explanation": "Possessive relative pronoun referring to the desk's surface.",
        "hint": "Possessive relative pronoun."
    },

    # 8. Nouns & Articles (nouns_articles)
    {
        "topic_slug": "nouns_articles",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "Could you give me a useful piece of ________ on how to prepare for the oral examination?",
        "options": ["A: advice", "B: advices", "C: advising", "D: advisement"],
        "correct_answer": "A",
        "explanation": "'Advice' is strictly uncountable in English and quantified with 'piece of'.",
        "hint": "Uncountable noun of recommendation."
    },
    {
        "topic_slug": "nouns_articles",
        "question_type": "open_cloze",
        "level": "B2",
        "stem": "Although she had ________ little previous experience in marketing, her enthusiasm won the panel over.",
        "options": None,
        "correct_answer": "very",
        "explanation": "'Very little experience' modifies the uncountable quantity.",
        "hint": "Intensifier before little."
    },

    # 9. Adjectives & Adverbs (adjectives_adverbs)
    {
        "topic_slug": "adjectives_adverbs",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "After finishing the thirty-kilometre mountain trek, the hikers were ________ exhausted.",
        "options": ["A: very", "B: absolutely", "C: slightly", "D: fairly"],
        "correct_answer": "B",
        "explanation": "'Exhausted' is an extreme/ungradable adjective, which requires 'absolutely' or 'completely', never 'very'.",
        "hint": "Modifier for extreme ungradable adjectives."
    },
    {
        "topic_slug": "adjectives_adverbs",
        "question_type": "key_word_transformation",
        "level": "B2",
        "stem": "If you practice more often, you will master the pronunciation faster.\nTHE\nThe more often you practice, ________ will master the pronunciation.",
        "options": None,
        "correct_answer": "the faster you",
        "explanation": "Double comparative structure: 'The + comparative ..., the + comparative ...'.",
        "hint": "Double comparative correlative."
    },

    # 10. Linkers & Prepositions (linkers_prepositions)
    {
        "topic_slug": "linkers_prepositions",
        "question_type": "open_cloze",
        "level": "B2",
        "stem": "In ________ of the heavy downpour, the outdoor marathon proceeded as scheduled.",
        "options": None,
        "correct_answer": "spite",
        "explanation": "Concessive prepositional phrase 'In spite of'.",
        "hint": "Three-part preposition meaning despite."
    },
    {
        "topic_slug": "linkers_prepositions",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "Your final exam score will depend entirely ________ how consistently you revise every evening.",
        "options": ["A: of", "B: in", "C: on", "D: with"],
        "correct_answer": "C",
        "explanation": "'Depend' strictly governs the preposition 'on'.",
        "hint": "Dependent preposition for depend."
    },

    # 11. Advanced Syntax (advanced_syntax)
    {
        "topic_slug": "advanced_syntax",
        "question_type": "key_word_transformation",
        "level": "B2",
        "stem": "I had rarely witnessed such a breathtaking theatrical performance.\nRARELY\n________ witnessed such a breathtaking theatrical performance.",
        "options": None,
        "correct_answer": "Rarely had I",
        "explanation": "Negative inversion: Fronted negative adverbial + auxiliary + subject + main verb.",
        "hint": "Invert auxiliary had and subject I."
    },
    {
        "topic_slug": "advanced_syntax",
        "question_type": "multiple_choice",
        "level": "B2",
        "stem": "No sooner ________ arrived at the station than the train pulled into the platform.",
        "options": ["A: had we", "B: we had", "C: did we", "D: we did"],
        "correct_answer": "A",
        "explanation": "'No sooner' requires inverted past perfect: 'No sooner had [subject] [participle] than...'.",
        "hint": "Inversion following No sooner."
    }
]


def seed_questions():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()
    try:
        count = 0
        for item in SAMPLE_QUESTIONS:
            exists = db.query(GrammarTopicQuestion).filter(
                GrammarTopicQuestion.stem == item["stem"]
            ).first()
            if not exists:
                q = GrammarTopicQuestion(
                    topic_slug=item["topic_slug"],
                    question_type=item["question_type"],
                    level=item["level"],
                    stem=item["stem"],
                    options=item.get("options"),
                    correct_answer=item["correct_answer"],
                    explanation=item.get("explanation"),
                    hint=item.get("hint")
                )
                db.add(q)
                count += 1
        db.commit()
        print(f"Successfully seeded {count} sample grammar roadmap questions!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding questions: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_questions()
