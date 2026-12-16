import pytest
import json
from unittest.mock import AsyncMock, MagicMock, patch
from app.services.practice.adaptive_writing_service import AdaptiveWritingService
from app.schemas.writing_ai_schema import (
    GenerateTranslationTextRequest,
    StructuredWritingCorrectionRequest
)
from app.schemas.word_stats import PrioritizedSelectionResponse, PrioritizedWordResponse, PrioritizedTrapResponse


@pytest.mark.asyncio
async def test_generate_text_for_translation():
    mock_db = MagicMock()
    service = AdaptiveWritingService(mock_db)

    # Mock selection
    service.stats_service.get_selection_for_exercise = MagicMock(return_value=PrioritizedSelectionResponse(
        words=[
            PrioritizedWordResponse(word_id=1, word_name="rely", priority_bucket="high_error"),
            PrioritizedWordResponse(word_id=2, word_name="schedule", priority_bucket="unused"),
        ],
        traps=[
            PrioritizedTrapResponse(
                trap_id=10, category="preposition", level="B1",
                trap_prompt="depend + on", correct_answer="depend on",
                common_mistakes=["depend of"], explanation="depend on"
            )
        ],
        total_words=2,
        total_traps=1,
        distribution={"unused": 1, "not_recent": 0, "high_error": 1}
    ))

    # Mock AI response
    ai_json = json.dumps({
        "text_to_translate": "No puedes depender solo de tu memoria. Programa una alarma y confÃ­a en tu calendario.",
        "context_hint": "OrganizaciÃ³n personal",
        "reference_translation": "You cannot rely solely on your memory. Schedule an alarm and depend on your calendar."
    })
    service.ai_service._call_llm = AsyncMock(return_value=ai_json)

    req = GenerateTranslationTextRequest(
        list_ids=[1],
        source_language="es",
        target_language="en",
        level="B1",
        word_count=3,
        trap_count=1
    )

    result = await service.generate_text_for_translation("user_123", req)

    assert "depender" in result.text_to_translate
    assert len(result.target_words) == 2
    assert len(result.target_traps) == 1
    assert result.target_words[0].name == "rely"


@pytest.mark.asyncio
async def test_correct_translation_updates_stats():
    mock_db = MagicMock()
    service = AdaptiveWritingService(mock_db)

    service.stats_service.record_word_result = MagicMock()
    service.stats_service.record_trap_result = MagicMock()

    ai_correction_json = json.dumps({
        "score": 85,
        "general_feedback": "Buen trabajo con los verbos, cuidado con la preposiciÃ³n.",
        "corrected_text": "You cannot depend on your memory, you should rely on your schedule.",
        "all_targets_met": True,
        "errors": [
            {
                "word_id": None,
                "trap_id": 10,
                "target_term": "depend on",
                "user_input": "depend of",
                "error_category": "preposition",
                "explanation": "depend rige on, no of",
                "suggested_correction": "depend on",
                "is_from_user_list": False
            }
        ],
        "word_evaluations": [
            {
                "word_id": 1,
                "target_term": "rely",
                "used_correctly": True,
                "user_form": "rely",
                "feedback": "Correcto"
            }
        ],
        "trap_evaluations": [
            {
                "trap_id": 10,
                "category": "preposition",
                "target_answer": "depend on",
                "passed": False,
                "user_mistake": "depend of",
                "explanation": "depend rige on, no of"
            }
        ]
    })
    service.ai_service._call_llm = AsyncMock(return_value=ai_correction_json)

    req = StructuredWritingCorrectionRequest(
        user_translation="You cannot depend of your memory, you should rely on your schedule.",
        original_text="No puedes depender de tu memoria, deberÃ­as confiar en tu horario.",
        target_words=[{"word_id": 1, "name": "rely"}],
        target_traps=[{"trap_id": 10, "correct_answer": "depend on"}],
        source_language="es",
        target_language="en",
        ai_language="es"
    )

    resp = await service.correct_translation_and_update_stats("user_123", req)

    assert resp.score == 85
    assert len(resp.errors) == 1
    assert resp.stats_updated is True
    # Verify that record_word_result and record_trap_result were called
    assert service.stats_service.record_word_result.called
    assert service.stats_service.record_trap_result.called
