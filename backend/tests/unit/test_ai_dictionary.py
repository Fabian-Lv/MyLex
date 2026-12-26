import json
from unittest.mock import AsyncMock, patch

import pytest

from app.prompts.ai_prompts import get_ai_prompt
from app.schemas.ai import DictionaryRequest
from app.services.core.ai_service import AIService


def test_dictionary_prompts_specify_result_object_format():
    for lang in ("es", "en"):
        prompt = get_ai_prompt("dictionary", "auto", "es", lang)
        assert '"result": [' in prompt
        assert "auto" not in prompt.split('"language":')[1].split("\n")[0]

    auto_target_es = get_ai_prompt("dictionary", "auto", "auto", "es")
    assert "el MISMO idioma detectado de la palabra/frase ingresada" in auto_target_es

    auto_target_en = get_ai_prompt("dictionary", "auto", "auto", "en")
    assert "the SAME detected language as the input word/phrase" in auto_target_en


@pytest.mark.asyncio
async def test_search_dictionary_parses_result_array_and_no_context_prompt(monkeypatch):
    monkeypatch.setattr("app.core.redis.redis_client", None)
    monkeypatch.setattr("app.core.database.SessionLocal", lambda: (_ for _ in ()).throw(RuntimeError("skip db cache")))
    service = AIService()
    captured = {}

    async def fake_call_llm(prompt, system_prompt, json_format=True, temp=0.1):
        captured["prompt"] = prompt
        captured["system_prompt"] = system_prompt
        return json.dumps({
            "result": [
                {
                    "name": "apple",
                    "language": "en",
                    "meaning": "Manzana.",
                    "type": ["Noun"],
                    "examples": ["I ate an apple."],
                    "synonyms": ["pome"],
                    "antonyms": [],
                }
            ]
        })

    with patch.object(service, "_call_llm", side_effect=fake_call_llm):
        req = DictionaryRequest(word="apple", language="auto", t_lang="es", use_ai=True, context="")
        res = await service.search_dictionary(req, ai_language="es")

    assert len(res) == 1
    assert res[0]["name"] == "apple"
    assert "Sin contexto adicional proporcionado" in captured["prompt"]


@pytest.mark.asyncio
async def test_search_dictionary_normalizes_single_dict_and_unwrapped_dict(monkeypatch):
    monkeypatch.setattr("app.core.redis.redis_client", None)
    service = AIService()

    with patch.object(
        service,
        "_call_llm",
        new=AsyncMock(return_value=json.dumps({"result": {"name": "run", "meaning": "Correr."}})),
    ):
        req = DictionaryRequest(word="run", language="en", t_lang="es", use_ai=True, context="I run daily.")
        res = await service.search_dictionary(req, ai_language="es")
        assert res == [{"name": "run", "meaning": "Correr."}]

    with patch.object(
        service,
        "_call_llm",
        new=AsyncMock(return_value=json.dumps({"name": "run", "meaning": "Correr."})),
    ):
        req = DictionaryRequest(word="run", language="en", t_lang="es", use_ai=True, context="I run daily.")
        res = await service.search_dictionary(req, ai_language="es")
        assert res == [{"name": "run", "meaning": "Correr."}]
