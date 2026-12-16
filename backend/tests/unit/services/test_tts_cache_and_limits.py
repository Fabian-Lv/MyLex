import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from pydantic import ValidationError

from app.schemas.chat import TextToSpeechAIRequest, TTS_MAX_TEXT_LENGTH
from app.services.core import ai_service as ai_service_module
from app.services.core.ai_service import AIService


def test_tts_request_rejects_empty_or_whitespace():
    with pytest.raises(ValidationError):
        TextToSpeechAIRequest(text="")
    with pytest.raises(ValidationError):
        TextToSpeechAIRequest(text="   \n\t  ")


def test_tts_request_rejects_text_over_max_length():
    with pytest.raises(ValidationError):
        TextToSpeechAIRequest(text="a" * (TTS_MAX_TEXT_LENGTH + 1))


def test_tts_request_strips_whitespace_and_accepts_max_length():
    req = TextToSpeechAIRequest(text="  hello world  ")
    assert req.text == "hello world"

    max_req = TextToSpeechAIRequest(text="a" * TTS_MAX_TEXT_LENGTH)
    assert len(max_req.text) == TTS_MAX_TEXT_LENGTH


@pytest.mark.asyncio
async def test_synthesize_speech_ai_uses_memory_cache_when_redis_unavailable():
    ai_service_module._TTS_MEMORY_CACHE.clear()
    fake_speech_response = MagicMock()
    fake_speech_response.content = b"fake-mp3-bytes"

    mock_create = AsyncMock(return_value=fake_speech_response)
    mock_client = MagicMock()
    mock_client.audio.speech.create = mock_create

    with patch.object(ai_service_module.redis_module, "redis_client", None), \
         patch.object(ai_service_module.api_key_manager, "get_all_keys", return_value=["k1"]), \
         patch.object(ai_service_module.api_key_manager, "get_active_key", return_value="k1"), \
         patch.object(ai_service_module, "AsyncOpenAI", return_value=mock_client):
        svc = AIService()
        res1 = await svc.synthesize_speech_ai(text="Hello cache", voice="nova")
        res2 = await svc.synthesize_speech_ai(text="  Hello cache  ", voice="nova")

    assert res1["status"] is True
    assert res1["audio_b64"] == res2["audio_b64"]
    assert mock_create.await_count == 1


@pytest.mark.asyncio
async def test_synthesize_speech_ai_uses_redis_cache():
    ai_service_module._TTS_MEMORY_CACHE.clear()
    mock_redis = AsyncMock()
    mock_redis.get = AsyncMock(return_value="cmVkaXMtYXVkaW8=")

    with patch.object(ai_service_module.redis_module, "redis_client", mock_redis), \
         patch.object(ai_service_module, "AsyncOpenAI") as mock_openai:
        svc = AIService()
        res = await svc.synthesize_speech_ai(text="Cached in redis", voice="alloy")

    assert res["status"] is True
    assert res["audio_b64"] == "cmVkaXMtYXVkaW8="
    mock_openai.assert_not_called()
