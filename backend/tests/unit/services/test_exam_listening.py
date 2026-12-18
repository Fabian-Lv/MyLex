import pytest
from unittest.mock import MagicMock, AsyncMock, patch
from app.services.exam.exam_service import ExamService
from app.services.core.admin_content_service import AdminContentService
from app.schemas.exam_schema import SubmitListeningRequest
from app.models.word_stats import ErrorLog
from app.models.exam import ExamExercise
from tests.unit.services.exam_test_payloads import write_seed_listening_banks


@pytest.fixture
def exam_svc(tmp_path):
    svc = ExamService()
    svc.ai._call_llm = AsyncMock()
    exam_data_dir = tmp_path / "exam_exercises"
    write_seed_listening_banks(exam_data_dir)
    svc.exam_data_dir = str(exam_data_dir)
    return svc


@pytest.fixture
def mock_db():
    db = MagicMock()
    db.query.return_value.filter.return_value.order_by.return_value.first.return_value = None
    db.query.return_value.filter.return_value.first.return_value = None
    db.query.return_value.filter.return_value.all.return_value = []
    db.query.return_value.filter.return_value.limit.return_value.all.return_value = []
    db.query.return_value.filter.return_value.count.return_value = 0
    return db


@pytest.mark.asyncio
async def test_get_listening_part1_seed(exam_svc, mock_db):
    res = await exam_svc.get_listening_exercise(mock_db, "user_1", part=1, mode="bank")
    assert res.part == 1
    assert len(res.extracts) == 8
    # Ensure correct answers and explanations are stripped from student view
    for ext in res.extracts:
        assert "answer" not in ext
        assert "explanation" not in ext
        assert "audio_text" in ext
        assert "question" in ext


@pytest.mark.asyncio
async def test_get_listening_part2_seed(exam_svc, mock_db):
    res = await exam_svc.get_listening_exercise(mock_db, "user_1", part=2, mode="bank")
    assert res.part == 2
    assert len(res.gaps) == 10
    assert res.audio_text is not None
    for gap in res.gaps:
        assert "answer" not in gap
        assert "explanation" not in gap
        assert "prompt" in gap


@pytest.mark.asyncio
async def test_get_listening_part3_seed(exam_svc, mock_db):
    res = await exam_svc.get_listening_exercise(mock_db, "user_1", part=3, mode="bank")
    assert res.part == 3
    assert len(res.speakers) == 5
    assert len(res.statements) == 8
    for spk in res.speakers:
        assert "answer" not in spk
        assert "audio_text" in spk


@pytest.mark.asyncio
async def test_get_listening_part4_seed(exam_svc, mock_db):
    res = await exam_svc.get_listening_exercise(mock_db, "user_1", part=4, mode="bank")
    assert res.part == 4
    assert len(res.questions) == 7
    assert res.audio_text is not None
    for q in res.questions:
        assert "answer" not in q
        assert "explanation" not in q


def test_submit_listening_part1_scoring_and_error_logging(exam_svc, mock_db):
    req = SubmitListeningRequest(
        part=1,
        exercise_id=None,
        answers={
            "1": "B",  # correct
            "2": "A",  # wrong (correct is B)
            "3": "B",  # wrong
            "4": "A",
            "5": "A",
            "6": "A",
            "7": "B",
            "8": "A"
        },
        difficult_words=["monopolized", "acoustic"]
    )

    res = exam_svc.submit_listening_exercise(mock_db, "user_1", req)
    assert res.total == 8
    assert res.score >= 1
    assert len(res.script) > 0

    # Verify db.add was called for wrong answers + difficult words
    added_errors = [call[0][0] for call in mock_db.add.call_args_list if isinstance(call[0][0], ErrorLog)]
    assert len(added_errors) > 0
    # Check that auditory_difficulty was logged
    auditory_logs = [e for e in added_errors if e.error_category == "auditory_difficulty"]
    assert len(auditory_logs) == 2


def test_submit_listening_part2_gap_completion(exam_svc, mock_db):
    req = SubmitListeningRequest(
        part=2,
        exercise_id=None,
        answers={
            "1": "twelve",      # correct
            "2": "snowshoes",   # correct
            "3": "metre",       # correct
            "4": "wrong",       # wrong
            "5": "seven",       # correct
            "6": "blue",        # correct
            "7": "camera",      # correct
            "8": "compensation",# correct
            "9": "retaliatory", # correct
            "10": "ecosystem"   # correct
        }
    )

    res = exam_svc.submit_listening_exercise(mock_db, "user_1", req)
    assert res.total == 10
    assert res.score == 9
    assert res.percentage == 90.0


def test_mark_difficult_words(exam_svc, mock_db):
    words = ["perilous", "amphorae", "dredges"]
    out = exam_svc.mark_difficult_words(mock_db, "user_test", words, source="listening_part4")
    assert out["status"] == "success"
    assert out["saved_count"] == 3
    assert mock_db.commit.called


def test_admin_add_listening_exercise():
    admin_svc = AdminContentService()
    mock_db = MagicMock()

    content = {
        "title": "Custom Test Part 1",
        "instructions": "Listen carefully",
        "extracts": [{"number": 1, "audio_text": "Sample", "question": "Q?", "options": ["A", "B", "C"], "answer": "A"}]
    }

    res = admin_svc.add_listening_exercise(mock_db, part=1, content=content, level="B2")
    assert res["status"] == "success"
    assert res["section"] == "listening_part1"
    assert mock_db.add.called
    assert mock_db.commit.called


@pytest.mark.asyncio
async def test_progressive_ai_listening_part1(exam_svc, mock_db, tmp_path):
    import json
    exam_svc.audio_dir = str(tmp_path)
    exam_svc.exam_data_dir = str(tmp_path / "exam_exercises")
    first_payload = {
        "title": "Short Independent Extracts",
        "instructions": "Listen",
        "extracts": [
            {
                "number": 1,
                "voice_gender": "female",
                "audio_text": "First extract audio text.",
                "question": "Q1?",
                "options": ["A: 1", "B: 2", "C: 3"],
                "answer": "A",
                "explanation": "Exp 1",
            }
        ],
    }
    remaining_payload = {
        "extracts": [
            {
                "number": i,
                "voice_gender": "male" if i % 2 == 0 else "female",
                "audio_text": f"Extract {i} audio text.",
                "question": f"Q{i}?",
                "options": ["A: 1", "B: 2", "C: 3"],
                "answer": "B",
                "explanation": f"Exp {i}",
            }
            for i in range(2, 9)
        ]
    }
    exam_svc.ai._call_llm = AsyncMock(
        side_effect=[json.dumps(first_payload), json.dumps(remaining_payload)]
    )

    def _refresh(obj):
        obj.id = 42

    mock_db.refresh.side_effect = _refresh

    # Create predefined folder & dummy cached mp3 for item 1
    part1_dir = tmp_path / "en" / "listening_part1"
    part1_dir.mkdir(parents=True, exist_ok=True)
    (part1_dir / "ex_42_extract_1.mp3").write_bytes(b"mp3")

    res_first = await exam_svc.get_listening_exercise(
        mock_db, "user_1", part=1, mode="ai", progressive=True
    )
    assert res_first.id == 42
    assert res_first.is_partial is True
    assert res_first.expected_total == 8
    assert len(res_first.extracts) == 1
    assert res_first.extracts[0]["audio_url"] == "/static/exam_audio/en/listening_part1/ex_42_extract_1.mp3"

    # Mock DB lookup for generate_remaining_listening_items
    stored_ex = ExamExercise(id=42, section="listening_part1", content=first_payload, level="B2")
    mock_db.query.return_value.filter.return_value.first.return_value = stored_ex
    for i in range(2, 9):
        (part1_dir / f"ex_42_extract_{i}.mp3").write_bytes(b"mp3")

    res_full = await exam_svc.generate_remaining_listening_items(mock_db, "user_1", 42)
    assert res_full.is_partial is False
    assert len(res_full.extracts) == 8
    assert res_full.extracts[7]["audio_url"] == "/static/exam_audio/en/listening_part1/ex_42_extract_8.mp3"


@pytest.mark.asyncio
async def test_get_listening_part1_skips_invalid_failed_and_empty_exercises(monkeypatch):
    mock_db = MagicMock()
    exam_svc = ExamService()

    # Invalid failed exercise (no extracts) + empty DB exercise + valid DB exercise
    bad_db_ex = ExamExercise(id=1, section="listening_part1", content={"title": "Empty"}, level="B2")
    good_db_ex = ExamExercise(
        id=2,
        section="listening_part1",
        content={
            "title": "Valid Part 1",
            "instructions": "Listen",
            "extracts": [
                {"number": 1, "audio_text": "Sample text", "question": "Q1", "options": ["A", "B", "C"], "answer": "A"}
            ],
        },
        level="B2",
    )

    mock_db.query.return_value.filter.return_value.all.return_value = [bad_db_ex, good_db_ex]

    with patch("app.services.exam.listening_service.WordStatsRepository") as mock_repo_cls, \
         patch.object(exam_svc, "_ensure_section_seeded"), \
         patch.object(exam_svc, "_ensure_listening_audio_cached", AsyncMock(side_effect=lambda db, ex, part, content: (content, []))), \
         patch("app.services.exam.listening_service.random.random", return_value=0.1):
        repo_inst = mock_repo_cls.return_value
        repo_inst.get_failed_exercises_for_menu.return_value = [
            {"part": 1, "failed_item": "1", "full_content": {}}
        ]
        repo_inst.get_exercise_history_map.return_value = {}
        repo_inst.select_adaptive_items.return_value = [good_db_ex]

        res = await exam_svc.get_listening_exercise(mock_db, "user_1", part=1, mode="bank")

    assert res.id == 2
    assert res.extracts is not None
    assert len(res.extracts) == 1
