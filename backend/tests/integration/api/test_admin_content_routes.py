from unittest.mock import AsyncMock, patch
import json
import os
from fastapi.testclient import TestClient

from app.core.config import settings
from app.models.exam import ExamExercise
from app.services.exam.exam_service import exam_service


def test_generate_missing_audio_requires_admin_key(client: TestClient):
    resp = client.post(
        "/api/admin/content/audio/generate-missing",
        json={"section": "listening", "part": 1},
    )
    assert resp.status_code == 403


def test_generate_missing_audio_invalid_section(client: TestClient, monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_API_KEY", "secret-admin-key")
    resp = client.post(
        "/api/admin/content/audio/generate-missing",
        headers={"X-Admin-Key": "secret-admin-key"},
        json={"section": "reading", "part": 1},
    )
    assert resp.status_code == 400


def test_generate_missing_audio_for_listening_part1(client: TestClient, db_session, monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_API_KEY", "secret-admin-key")

    ex_missing = ExamExercise(
        section="listening_part1",
        level="B2",
        content={
            "title": "Part 1 Missing",
            "instructions": "Listen",
            "extracts": [{"number": 1, "audio_text": "Hello world", "question": "Q", "options": {}}],
        },
    )
    ex_present = ExamExercise(
        section="listening_part1",
        level="B2",
        content={
            "title": "Part 1 Present",
            "instructions": "Listen",
            "extracts": [{"number": 1, "audio_text": "Already cached", "question": "Q", "options": {}}],
        },
    )
    db_session.add_all([ex_missing, ex_present])
    db_session.commit()
    db_session.refresh(ex_missing)
    db_session.refresh(ex_present)

    def fake_resolve(ex_key, item_key, part=None, language="en"):
        if ex_key == f"ex_{ex_present.id}":
            return f"/static/exam_audio/{language}/listening_part1/{ex_key}/{item_key}.mp3"
        return None

    async def fake_synth(ex_id, part, content, voice="nova", force=False, language="en"):
        url = f"/static/exam_audio/{language}/listening_part{part}/ex_{ex_id}/extract_1.mp3"
        content["extracts"][0]["audio_url"] = url
        return content, [url]

    with patch.object(exam_service, "_resolve_audio_url", side_effect=fake_resolve), \
         patch.object(exam_service, "_synthesize_content_audio", side_effect=fake_synth):
        resp = client.post(
            "/api/admin/content/audio/generate-missing",
            headers={"X-Admin-Key": "secret-admin-key"},
            json={"section": "listening", "part": 1},
        )

    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "success"
    assert data["section"] == "listening_part1"
    assert data["updated_exercises"] == 1
    assert data["updated_exercise_ids"] == [ex_missing.id]
    assert data["skipped_exercises"] == 1
    assert len(data["generated_files"]) == 1


def test_add_grammar_theory_creates_and_merges_missing(client: TestClient, tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "ADMIN_API_KEY", "secret-admin-key")
    monkeypatch.setattr("app.services.core.admin_content_service.DATA_DIR", str(tmp_path))

    payload = {
        "topic_slug": "inversion_test",
        "title": "Inversion Test",
        "level_range": "B2-C1",
        "summary": "Summary",
        "concepts": [
            {
                "concept": "Negative Inversion",
                "content": "Invert subject and auxiliary.",
                "rules": ["Never have I seen..."],
                "examples": [{"sentence": "Never have I seen this.", "explanation": "Inversion"}],
            }
        ],
        "common_mistakes": [
            {"mistake": "Never I have seen", "correction": "Never have I seen", "why": "Invert auxiliary"}
        ],
        "only_if_missing": True,
    }

    resp1 = client.post(
        "/api/admin/content/grammar-theory/add",
        headers={"X-Admin-Key": "secret-admin-key"},
        json=payload,
    )
    assert resp1.status_code == 200
    assert resp1.json()["status"] == "created"

    filepath = os.path.join(tmp_path, "grammar_theory", "inversion_test.json")
    assert os.path.exists(filepath)

    # Same payload again -> skipped
    resp2 = client.post(
        "/api/admin/content/grammar-theory/add",
        headers={"X-Admin-Key": "secret-admin-key"},
        json=payload,
    )
    assert resp2.status_code == 200
    assert resp2.json()["status"] == "skipped"

    # Add a new concept -> updated
    payload["concepts"].append(
        {
            "concept": "Cleft Sentences",
            "content": "Focus emphasis.",
            "rules": [],
            "examples": [],
        }
    )
    resp3 = client.post(
        "/api/admin/content/grammar-theory/add",
        headers={"X-Admin-Key": "secret-admin-key"},
        json=payload,
    )
    assert resp3.status_code == 200
    assert resp3.json()["status"] == "updated"
    assert resp3.json()["added_concepts"] == 1

    with open(filepath, "r", encoding="utf-8") as f:
        saved = json.load(f)
    assert len(saved["concepts"]) == 2
