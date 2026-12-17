import json
import pytest
from unittest.mock import AsyncMock

from app.models.exam import ExamExercise
from app.models.user import User
from app.models.vocabulary import Word
from app.models.word_stats import ErrorLog, GrammarTrap, WordStats, UserTrapStats
from app.repositories.word_stats_repository import WordStatsRepository
from app.services.exam.exam_service import ExamService
from tests.unit.services.exam_test_payloads import WRITING_PART1_SEED


@pytest.fixture
def test_user(db_session):
    user = User(id="user_skill_1", email="skill@example.com", name="Skill Tester")
    db_session.add(user)
    db_session.commit()
    return user


def test_listening_errors_isolated_to_listening_skill(db_session, test_user):
    repo = WordStatsRepository(db_session)

    # Seed errors across different skills
    db_session.add_all([
        ErrorLog(
            user_id=test_user.id,
            source_exercise="listening",
            error_category="auditory_difficulty",
            error_type="word",
            word_name="thoroughly",
            user_input="thoroughly",
            correct_answer="thoroughly",
        ),
        ErrorLog(
            user_id=test_user.id,
            source_exercise="listening_part2",
            error_category="listening_comprehension",
            error_type="word",
            word_name="schedule",
            user_input="scedule",
            correct_answer="schedule",
        ),
        ErrorLog(
            user_id=test_user.id,
            source_exercise="speaking_part2",
            error_category="speaking_pronunciation",
            error_type="word",
            word_name="comfortable",
            user_input="confortable",
            correct_answer="komf-ta-bl",
        ),
        ErrorLog(
            user_id=test_user.id,
            source_exercise="grammar_roadmap",
            error_category="conditionals",
            error_type="exercise",
            word_name="had known",
            user_input="would have knew",
            correct_answer="had known",
        ),
        ErrorLog(
            user_id=test_user.id,
            source_exercise="writing_fce",
            error_category="spelling",
            error_type="exercise",
            word_name="accomodation",
            user_input="accomodation",
            correct_answer="accommodation",
        ),
        ErrorLog(
            user_id=test_user.id,
            source_exercise="use_of_english",
            error_category="preposition",
            error_type="trap",
            word_name="depend on",
            user_input="depend of",
            correct_answer="depend on",
        ),
    ])
    db_session.commit()

    # Listening ONLY gets listening errors
    listening_words = repo.get_error_words_for_skill(test_user.id, skill="listening", limit=10)
    assert set(listening_words) == {"thoroughly", "schedule"}

    # Writing gets grammar, use_of_english, spelling — NEVER listening or pronunciation
    writing_words = repo.get_error_words_for_skill(test_user.id, skill="writing", limit=10)
    assert "thoroughly" not in writing_words
    assert "schedule" not in writing_words
    assert "comfortable" not in writing_words
    assert "had known" in writing_words
    assert "accommodation" in writing_words
    assert "depend on" in writing_words

    # Reading gets use_of_english, grammar, spelling — NEVER listening or pronunciation
    reading_words = repo.get_error_words_for_skill(test_user.id, skill="reading", limit=10)
    assert "thoroughly" not in reading_words
    assert "comfortable" not in reading_words
    assert "had known" in reading_words
    assert "depend on" in reading_words
    assert "accommodation" in reading_words

    # Speaking gets pronunciation & grammar — NEVER listening or spelling
    speaking_words = repo.get_error_words_for_skill(test_user.id, skill="speaking", limit=10)
    assert "comfortable" in speaking_words
    assert "had known" in speaking_words
    assert "thoroughly" not in speaking_words
    assert "accommodation" not in speaking_words


@pytest.mark.asyncio
async def test_writing_recommends_max_10_and_marks_used_done_and_updates_stats(db_session, test_user):
    # Create 12 vocabulary words (unreviewed) + 1 grammar error + 1 trap
    for i in range(12):
        db_session.add(Word(user_id=test_user.id, name=f"vocabword{i}"))
    db_session.add(ErrorLog(
        user_id=test_user.id,
        source_exercise="grammar_roadmap",
        error_category="verb_tenses",
        error_type="exercise",
        word_name="although",
        user_input="despite",
        correct_answer="although",
    ))
    trap = GrammarTrap(
        category="preposition",
        level="B2",
        language="en",
        trap_prompt="insist + [prep]",
        correct_answer="insist on",
        common_mistakes=["insist in"],
        explanation="Use 'insist on'.",
    )
    db_session.add(trap)
    db_session.add(ExamExercise(
        section="writing_part1",
        level="B2",
        content=WRITING_PART1_SEED,
    ))
    db_session.commit()

    svc = ExamService()
    prompt_res = await svc.get_writing_fce_prompt(db_session, test_user.id, part=1, format_type="essay")
    assert len(prompt_res.user_random_words) == 10
    assert "although" in prompt_res.user_random_words

    # Now mark used items as practiced
    repo = WordStatsRepository(db_session)
    counts = repo.mark_target_items_practiced(
        user_id=test_user.id,
        used_items=["although", "vocabword0", "insist on"],
        source_exercise="writing_fce",
    )
    db_session.commit()

    assert counts["words"] == 1
    assert counts["traps"] == 1
    assert counts["error_logs"] == 1

    # ErrorLog should be resolved and times_practiced incremented
    err_log = db_session.query(ErrorLog).filter(ErrorLog.user_id == test_user.id).first()
    assert err_log.is_resolved is True
    assert err_log.times_practiced == 1
    assert err_log.resolved_at is not None

    # WordStats & UserTrapStats should be incremented
    ws = db_session.query(WordStats).filter(WordStats.user_id == test_user.id).first()
    assert ws is not None and ws.times_tested == 1 and ws.consecutive_correct == 1

    ts = db_session.query(UserTrapStats).filter(UserTrapStats.user_id == test_user.id).first()
    assert ts is not None and ts.times_tested == 1 and ts.consecutive_correct == 1

    # Resolved error should no longer be recommended
    next_errors = repo.get_error_words_for_skill(test_user.id, skill="writing", limit=10)
    assert "although" not in next_errors


@pytest.mark.asyncio
async def test_reading_ai_includes_mistake_patterns_and_excludes_listening(db_session, test_user):
    db_session.add(Word(user_id=test_user.id, name="resilient"))
    db_session.add(ErrorLog(
        user_id=test_user.id,
        source_exercise="listening",
        error_category="auditory_difficulty",
        error_type="word",
        word_name="squirrel",
        user_input="squirrel",
        correct_answer="squirrel",
    ))
    db_session.add(ErrorLog(
        user_id=test_user.id,
        source_exercise="reading_part1",
        error_category="use_of_english_part1",
        error_type="exercise",
        user_input="A",
        correct_answer="C",
        exercise_data={
            "part": 1,
            "failed_gap": "2",
            "full_content": {
                "title": "Urban Parks",
                "gaps": [{"number": 2, "options": ["A: make", "B: do", "C: take", "D: have"], "answer": "C"}],
            },
        },
    ))
    db_session.commit()

    svc = ExamService()
    captured_prompts = []

    async def fake_llm(user_prompt, system_prompt, json_format=True, **kwargs):
        captured_prompts.append(user_prompt)
        return json.dumps({
            "title": "AI Reading",
            "text": "Sample (1) ______ text.",
            "gaps": [{"number": 1, "options": ["A: one", "B: two", "C: three", "D: four"], "answer": "A", "explanation": "ok"}],
        })

    svc.ai._call_llm = AsyncMock(side_effect=fake_llm)
    res = await svc._generate_ai_reading_exercise(db_session, test_user.id, part=1)

    assert res.mode == "ai"
    assert len(captured_prompts) == 1
    prompt_sent = captured_prompts[0]
    assert "PAST MISTAKE PATTERN ANALYSIS" in prompt_sent
    assert "user answered 'A' instead of 'C'" in prompt_sent
    assert "resilient" in prompt_sent
    assert "squirrel" not in prompt_sent
