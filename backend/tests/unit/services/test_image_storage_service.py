import os
import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from app.core.exceptions import ValidationError
from app.services.core.image_storage_service import ImageStorageService


def test_is_pixabay_url():
    assert ImageStorageService.is_pixabay_url("https://pixabay.com/get/abc.jpg") is True
    assert ImageStorageService.is_pixabay_url("https://cdn.pixabay.com/photo/abc.jpg") is True
    assert ImageStorageService.is_pixabay_url("http://pixabay.com/get/abc.jpg") is False
    assert ImageStorageService.is_pixabay_url("https://example.com/abc.jpg") is False
    assert ImageStorageService.is_pixabay_url(None) is False


@pytest.mark.asyncio
async def test_persist_non_pixabay_url_returns_unchanged():
    service = ImageStorageService()
    url = "https://example.com/custom.jpg"
    assert await service.persist_image_if_pixabay(url, pixabay_id=123) == url


@pytest.mark.asyncio
async def test_persist_pixabay_image_local(tmp_path, monkeypatch):
    monkeypatch.setattr("app.services.core.image_storage_service.settings.ENVIRONMENT", "local")
    monkeypatch.setattr("app.services.core.image_storage_service.settings.BACKEND_BASE_URL", "http://localhost:8000")
    monkeypatch.setattr("app.services.core.image_storage_service.DATA_DIR", str(tmp_path))

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.headers = {"content-type": "image/jpeg"}
    mock_response.content = b"fake-jpeg-bytes"

    mock_client = AsyncMock()
    mock_client.get.return_value = mock_response
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    with patch("app.services.core.image_storage_service.httpx.AsyncClient", return_value=mock_client):
        service = ImageStorageService()
        result_url = await service.persist_image_if_pixabay(
            "https://pixabay.com/get/apple_640.jpg",
            pixabay_id=195893,
        )

    assert result_url == "http://localhost:8000/static/word_images/pixabay_195893.jpg"
    saved_file = tmp_path / "word_images" / "pixabay_195893.jpg"
    assert saved_file.exists()
    assert saved_file.read_bytes() == b"fake-jpeg-bytes"


@pytest.mark.asyncio
async def test_persist_pixabay_image_production_s3_cloudfront(monkeypatch):
    monkeypatch.setattr("app.services.core.image_storage_service.settings.ENVIRONMENT", "production")
    monkeypatch.setattr("app.services.core.image_storage_service.settings.IMAGES_S3_BUCKET", "mylex-images-bucket")
    monkeypatch.setattr("app.services.core.image_storage_service.settings.ASSETS_CDN_URL", "https://d123.cloudfront.net")

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.headers = {"content-type": "image/png"}
    mock_response.content = b"fake-png-bytes"

    mock_client = AsyncMock()
    mock_client.get.return_value = mock_response
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    mock_s3 = MagicMock()

    with patch("app.services.core.image_storage_service.httpx.AsyncClient", return_value=mock_client):
        service = ImageStorageService()
        service._s3_client = mock_s3
        result_url = await service.persist_image_if_pixabay(
            "https://cdn.pixabay.com/photo/apple.png",
            pixabay_id=42,
        )

    assert result_url == "https://d123.cloudfront.net/word_images/pixabay_42.png"
    mock_s3.put_object.assert_called_once_with(
        Bucket="mylex-images-bucket",
        Key="word_images/pixabay_42.png",
        Body=b"fake-png-bytes",
        ContentType="image/png",
        CacheControl="public, max-age=31536000, immutable",
    )


@pytest.mark.asyncio
async def test_persist_pixabay_rejects_non_image():
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.headers = {"content-type": "text/html"}
    mock_response.content = b"<html>not an image</html>"

    mock_client = AsyncMock()
    mock_client.get.return_value = mock_response
    mock_client.__aenter__.return_value = mock_client
    mock_client.__aexit__.return_value = False

    with patch("app.services.core.image_storage_service.httpx.AsyncClient", return_value=mock_client):
        service = ImageStorageService()
        with pytest.raises(ValidationError, match="not a supported image type"):
            await service.persist_image_if_pixabay("https://pixabay.com/get/bad.html")
