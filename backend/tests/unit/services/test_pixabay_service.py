import pytest
from unittest.mock import AsyncMock, MagicMock, patch
import httpx

from app.core.exceptions import ExternalServiceError
from app.services.core.pixabay_service import PixabayService


@pytest.mark.asyncio
async def test_search_images_success(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "test-pixabay-key")

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "total": 100,
        "totalHits": 50,
        "hits": [
            {
                "id": 1,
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

    with patch("app.services.core.pixabay_service.httpx.AsyncClient", return_value=mock_client):
        service = PixabayService()
        result = await service.search_images("apple", page=2, per_page=10)

    assert result == {
        "items": [
            {
                "link": "https://pixabay.com/get/apple_640.jpg",
                "thumbnail": "https://cdn.pixabay.com/photo/apple_150.jpg",
                "title": "apple, fruit, red",
            }
        ],
        "total": 50,
    }
    mock_client.get.assert_awaited_once_with(
        "https://pixabay.com/api/",
        params={
            "key": "test-pixabay-key",
            "q": "apple",
            "lang": "en",
            "safesearch": "true",
            "page": 2,
            "per_page": 10,
        },
    )


@pytest.mark.asyncio
async def test_search_images_empty_query(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "test-pixabay-key")
    service = PixabayService()
    result = await service.search_images("   ")
    assert result == {"items": [], "total": 0}


@pytest.mark.asyncio
async def test_search_images_missing_api_key(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", None)
    service = PixabayService()
    with pytest.raises(ExternalServiceError, match="Pixabay API key is not configured"):
        await service.search_images("apple")


@pytest.mark.asyncio
async def test_search_images_http_error(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "test-pixabay-key")

    mock_response = MagicMock()
    mock_response.status_code = 429

    mock_client = AsyncMock()
    mock_client.get.return_value = mock_response
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    with patch("app.services.core.pixabay_service.httpx.AsyncClient", return_value=mock_client):
        service = PixabayService()
        with pytest.raises(ExternalServiceError, match="status 429"):
            await service.search_images("apple")


@pytest.mark.asyncio
async def test_search_images_request_error(monkeypatch):
    monkeypatch.setattr("app.services.core.pixabay_service.settings.PIXABAY_API_KEY", "test-pixabay-key")

    mock_client = AsyncMock()
    mock_client.get.side_effect = httpx.ConnectError("Connection failed")
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    with patch("app.services.core.pixabay_service.httpx.AsyncClient", return_value=mock_client):
        service = PixabayService()
        with pytest.raises(ExternalServiceError, match="Unable to reach Pixabay"):
            await service.search_images("apple")
