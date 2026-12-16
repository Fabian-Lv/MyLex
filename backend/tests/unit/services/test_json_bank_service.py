import json
from app.services.core.json_bank_service import (
    append_items_to_json_bank,
    get_exam_part_max_limit,
    LISTENING_JSON_MAX,
    READING_JSON_MAX,
    USE_OF_ENGLISH_JSON_MAX,
)


def test_exam_part_max_limits():
    for p in range(1, 5):
        assert get_exam_part_max_limit(f"listening_part{p}") == 100
        assert get_exam_part_max_limit(f"reading_part{p}") == 150
    for p in range(5, 8):
        assert get_exam_part_max_limit(f"reading_part{p}") == 25
    assert LISTENING_JSON_MAX == 100
    assert READING_JSON_MAX == 25
    assert USE_OF_ENGLISH_JSON_MAX == 150


def test_append_items_to_json_bank_respects_max_and_deduplicates(tmp_path):
    target = tmp_path / "reading_part5.json"
    items = [{"title": f"Story {i}", "text": f"Text {i}"} for i in range(30)]

    added = append_items_to_json_bank(str(target), items, max_items=READING_JSON_MAX)
    assert added == 25

    data = json.loads(target.read_text(encoding="utf-8"))
    assert len(data) == 25

    # Appending again when already at max adds 0
    added_again = append_items_to_json_bank(
        str(target), [{"title": "Extra", "text": "Extra"}], max_items=READING_JSON_MAX
    )
    assert added_again == 0


def test_append_items_to_json_bank_with_lang_key(tmp_path):
    target = tmp_path / "conditionals.json"
    items = [
        {"topic": "conditionals", "dynamic": "fill_in_blank", "context_sentence": "If it rains, I ___ stay.", "expected_answer": "will"},
        {"topic": "conditionals", "dynamic": "fill_in_blank", "context_sentence": "If it rains, I ___ stay.", "expected_answer": "will"},
        {"topic": "conditionals", "dynamic": "transformation", "context_sentence": "Unless you study, you will fail.", "expected_answer": "If you don't study"},
    ]

    added = append_items_to_json_bank(str(target), items, max_items=USE_OF_ENGLISH_JSON_MAX, lang_key="en")
    assert added == 2

    data = json.loads(target.read_text(encoding="utf-8"))
    assert "en" in data
    assert len(data["en"]) == 2
