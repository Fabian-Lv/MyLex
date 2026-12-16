import pytest
import json
from unittest.mock import AsyncMock, MagicMock
from app.services.practice.use_of_english_service import UseOfEnglishService
from app.schemas.use_of_english_schema import (
    UseOfEnglishGenerateRequest,
    UseOfEnglishValidateRequest,
    UseOfEnglishValidateItem
)


@pytest.mark.asyncio
async def test_generate_use_of_english():
    mock_db = MagicMock()
    service = UseOfEnglishService(mock_db)

    # Mock DB traps
    mock_trap = MagicMock()
    mock_trap.id = 1
    mock_trap.category = "preposition"
    mock_trap.trap_prompt = "depend + preposition"
    mock_trap.correct_answer = "depend on"
    mock_trap.common_mistakes = ["depend of"]
    service.stats_repo.get_traps_by_level = MagicMock(return_value=[mock_trap])

    # Mock AI response
    ai_exercises_json = json.dumps([
        {
            "id": "uoe_1",
            "topic": "use_of_english",
            "dynamic": "fill_in_blank",
            "instruction": "Escribe la preposiciÃ³n adecuada:",
            "word_name": "depend",
            "context_sentence": "We cannot depend ___ their support.",
            "sentence_parts": ["We cannot depend ", " their support."],
            "expected_answer": "on",
            "validation_type": "exact_match",
            "explanation": "depend rige on",
            "trap_id": 1
        }
    ])
    service.ai_service._call_llm = AsyncMock(return_value=ai_exercises_json)

    req = UseOfEnglishGenerateRequest(
        level="B1",
        exercise_count=1,
        focus_categories=["preposition"]
    )

    exercises = await service.generate_personalized_exercises("user_123", req)
    assert len(exercises) == 1
    assert exercises[0].expected_answer == "on"
    assert exercises[0].topic == "use_of_english"


@pytest.mark.asyncio
async def test_validate_answers_and_record_stats():
    mock_db = MagicMock()
    service = UseOfEnglishService(mock_db)
    service.stats_service.record_trap_result = MagicMock()

    req = UseOfEnglishValidateRequest(
        answers=[
            UseOfEnglishValidateItem(
                exercise_id="uoe_1",
                trap_id=1,
                target_answer="on",
                user_answer="on",
                exercise_type="fill_in_blank"
            ),
            UseOfEnglishValidateItem(
                exercise_id="uoe_2",
                trap_id=2,
                target_answer="make",
                user_answer="do",
                exercise_type="fill_in_blank"
            )
        ]
    )

    result = await service.validate_answers_and_record_stats("user_123", req)

    assert result.score == 50  # 1 of 2 correct
    assert result.correct_count == 1
    assert result.total_count == 2
    assert service.stats_service.record_trap_result.call_count == 2

