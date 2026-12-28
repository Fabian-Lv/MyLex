import json
import pytest
from unittest.mock import AsyncMock, MagicMock, patch
import httpx

from app.core.exceptions import ExternalServiceError
from app.services.core.pixabay_service import PixabayService, PIXABAY_CACHE_TTL_SECONDS


@pytest.mark.asyncio
async def test_search_images_success_and_caches_24h(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "test-pixabay-key")

    mock_redis = AsyncMock()
    mock_redis.get.return_value = None
    monkeypatch.setattr("app.services.core.pixabay_service.redis_client", mock_redis)

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "total": 100,
        "totalHits": 50,
        "hits": [
            {
                "id": 195893,
                "pageURL": "https://pixabay.com/photos/apple-195893/",
                "tags": "apple, fruit, red",
                "previewURL": "https://cdn.pixabay.com/photo/apple_150.jpg",
                "webformatURL": "https://pixabay.com/get/apple_640.jpg",
                "largeImageURL": "https://pixabay.com/get/apple_1280.jpg",
            }
        ],
    }

    mock_client = AsyncMock()
    mock_client.get.return_value = mock_response
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    expected = {
        "items": [
            {
                "pixabay_id": 195893,
                "page_url": "https://pixabay.com/photos/apple-195893/",
                "link": "https://pixabay.com/get/apple_640.jpg",
                "thumbnail": "https://cdn.pixabay.com/photo/apple_150.jpg",
                "title": "apple, fruit, red",
            }
        ],
        "total": 50,
    }

    with patch("app.services.core.pixabay_service.httpx.AsyncClient", return_value=mock_client):
        service = PixabayService()
        result = await service.search_images("Apple", page=2, per_page=10)

    assert result == expected
    mock_redis.get.assert_awaited_once_with("pixabay:search:apple:2:10")
    mock_redis.set.assert_awaited_once_with(
        "pixabay:search:apple:2:10",
        json.dumps(expected),
        ex=PIXABAY_CACHE_TTL_SECONDS,
    )
    mock_client.get.assert_awaited_once_with(
        "https://pixabay.com/api/",
        params={
            "key": "test-pixabay-key",
            "q": "Apple",
            "lang": "en",
            "safesearch": "true",
            "page": 2,
            "per_page": 10,
        },
    )


@pytest.mark.asyncio
async def test_search_images_returns_cached_without_api_call(monkeypatch):
    cached_payload = {
        "items": [
            {
                "pixabay_id": 1,
                "page_url": "https://pixabay.com/photos/apple-1/",
                "link": "https://pixabay.com/get/apple_640.jpg",
                "thumbnail": "https://cdn.pixabay.com/photo/apple_150.jpg",
                "title": "apple",
            }
        ],
        "total": 1,
    }
    mock_redis = AsyncMock()
    mock_redis.get.return_value = json.dumps(cached_payload)
    monkeypatch.setattr("app.services.core.pixabay_service.redis_client", mock_redis)

    with patch("app.services.core.pixabay_service.httpx.AsyncClient") as mock_http:
        service = PixabayService()
        result = await service.search_images("apple", page=1, per_page=10)

    assert result == cached_payload
    mock_http.assert_not_called()


@pytest.mark.asyncio
async def test_search_images_empty_query(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "test-pixabay-key")
    service = PixabayService()
    result = await service.search_images("   ")
    assert result == {"items": [], "total": 0}


@pytest.mark.asyncio
async def test_search_images_missing_api_key(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", None)
    monkeypatch.setattr("app.services.core.pixabay_service.redis_client", None)
    service = PixabayService()
    with pytest.raises(ExternalServiceError, match="Pixabay API key is not configured"):
        await service.search_images("apple")


@pytest.mark.asyncio
async def test_search_images_http_error(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "test-pixabay-key")
    monkeypatch.setattr("app.services.core.pixabay_service.redis_client", None)

    mock_response = MagicMock()
    mock_response.status_code = 429

    mock_client = AsyncMock()
    mock_client.get.return_value = mock_response
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    with patch("app.services.core.pixabay_service.httpx.AsyncClient", return_value=mock_client):
        service = PixabayService()
        with pytest.raises(ExternalServiceError, match="rate limit exceeded"):
            await service.search_images("apple")


@pytest.mark.asyncio
async def test_search_images_auth_error(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "bad-key")
    monkeypatch.setattr("app.services.core.pixabay_service.redis_client", None)

    mock_response = MagicMock()
    mock_response.status_code = 403

    mock_client = AsyncMock()
    mock_client.get.return_value = mock_response
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    with patch("app.services.core.pixabay_service.httpx.AsyncClient", return_value=mock_client):
        service = PixabayService()
        with pytest.raises(ExternalServiceError, match="authentication or request configuration failed"):
            await service.search_images("apple")


@pytest.mark.asyncio
async def test_search_images_invalid_json(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "test-pixabay-key")
    monkeypatch.setattr("app.services.core.pixabay_service.redis_client", None)

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.side_effect = ValueError("Invalid JSON")

    mock_client = AsyncMock()
    mock_client.get.return_value = mock_response
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    with patch("app.services.core.pixabay_service.httpx.AsyncClient", return_value=mock_client):
        service = PixabayService()
        with pytest.raises(ExternalServiceError, match="Invalid response received"):
            await service.search_images("apple")


@pytest.mark.asyncio
async def test_search_images_request_error(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "test-pixabay-key")
    monkeypatch.setattr("app.services.core.pixabay_service.redis_client", None)

    mock_client = AsyncMock()
    mock_client.get.side_effect = httpx.ConnectError("Connection failed")
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    with patch("app.services.core.pixabay_service.httpx.AsyncClient", return_value=mock_client):
        service = PixabayService()
        with pytest.raises(ExternalServiceError, match="Unable to reach Pixabay"):
            await service.search_images("apple")
