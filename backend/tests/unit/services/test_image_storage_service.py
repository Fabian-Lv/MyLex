import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from app.core.exceptions import ValidationError
from app.services.core.image_storage_service import ImageStorageService


def _mock_stream_client(status_code=200, headers=None, chunks=None, final_url="https://pixabay.com/get/apple.jpg"):
    mock_response = MagicMock()
    mock_response.status_code = status_code
    mock_response.headers = headers or {"content-type": "image/jpeg"}
    mock_response.url = final_url

    async def aiter_bytes():
        for c in (chunks if chunks is not None else [b"fake-bytes"]):
            yield c

    mock_response.aiter_bytes = aiter_bytes

    stream_ctx = AsyncMock()
    stream_ctx.__aenter__.return_value = mock_response
    stream_ctx.__aexit__.return_value = False

    mock_client = MagicMock()
    mock_client.stream.return_value = stream_ctx

    client_ctx = AsyncMock()
    client_ctx.__aenter__.return_value = mock_client
    client_ctx.__aexit__.return_value = False
    return client_ctx


def test_is_pixabay_url():
    assert ImageStorageService.is_pixabay_url("https://pixabay.com/get/abc.jpg") is True
    assert ImageStorageService.is_pixabay_url("https://cdn.pixabay.com/photo/abc.jpg") is True
    assert ImageStorageService.is_pixabay_url("https://user@pixabay.com/get/abc.jpg") is False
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

    client_ctx = _mock_stream_client(
        headers={"content-type": "image/jpeg"},
        chunks=[b"fake-jpeg-bytes"],
        final_url="https://pixabay.com/get/apple_640.jpg",
    )

    with patch("app.services.core.image_storage_service.httpx.AsyncClient", return_value=client_ctx):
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

    client_ctx = _mock_stream_client(
        headers={"content-type": "image/png"},
        chunks=[b"fake-png-bytes"],
        final_url="https://cdn.pixabay.com/photo/apple.png",
    )
    mock_s3 = MagicMock()

    with patch("app.services.core.image_storage_service.httpx.AsyncClient", return_value=client_ctx):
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
    client_ctx = _mock_stream_client(
        headers={"content-type": "text/html"},
        chunks=[b"<html>not an image</html>"],
    )

    with patch("app.services.core.image_storage_service.httpx.AsyncClient", return_value=client_ctx):
        service = ImageStorageService()
        with pytest.raises(ValidationError, match="not a supported image type"):
            await service.persist_image_if_pixabay("https://pixabay.com/get/bad.html")


@pytest.mark.asyncio
async def test_persist_pixabay_rejects_redirect_off_pixabay():
    client_ctx = _mock_stream_client(
        headers={"content-type": "image/jpeg"},
        chunks=[b"fake"],
        final_url="http://169.254.169.254/latest/meta-data/",
    )

    with patch("app.services.core.image_storage_service.httpx.AsyncClient", return_value=client_ctx):
        service = ImageStorageService()
        with pytest.raises(ValidationError, match="not an allowed Pixabay host"):
            await service.persist_image_if_pixabay("https://pixabay.com/get/redirect.jpg")


@pytest.mark.asyncio
async def test_persist_pixabay_image_staging_s3_endpoint_url(monkeypatch):
    monkeypatch.setattr("app.services.core.image_storage_service.settings.ENVIRONMENT", "staging")
    monkeypatch.setattr("app.services.core.image_storage_service.settings.IMAGES_S3_BUCKET", "mylex-images-staging")
    monkeypatch.setattr("app.services.core.image_storage_service.settings.ASSETS_CDN_URL", "https://localhost:8443")
    monkeypatch.setattr("app.services.core.image_storage_service.settings.AWS_REGION", "eu-south-2")
    monkeypatch.setattr("app.services.core.image_storage_service.settings.AWS_ACCESS_KEY_ID", "test")
    monkeypatch.setattr("app.services.core.image_storage_service.settings.AWS_SECRET_ACCESS_KEY", "test")
    monkeypatch.setattr("app.services.core.image_storage_service.settings.AWS_ENDPOINT_URL", "http://floci:4566")

    client_ctx = _mock_stream_client(
        headers={"content-type": "image/png"},
        chunks=[b"staging-png-bytes"],
        final_url="https://cdn.pixabay.com/photo/apple.png",
    )
    mock_s3 = MagicMock()
    mock_boto_client = MagicMock(return_value=mock_s3)

    with (
        patch("app.services.core.image_storage_service.httpx.AsyncClient", return_value=client_ctx),
        patch("boto3.client", mock_boto_client),
    ):
        service = ImageStorageService()
        assert service.is_production is True
        result_url = await service.persist_image_if_pixabay(
            "https://cdn.pixabay.com/photo/apple.png",
            pixabay_id=99,
        )

    assert result_url == "https://localhost:8443/word_images/pixabay_99.png"
    mock_boto_client.assert_called_once_with(
        "s3",
        region_name="eu-south-2",
        aws_access_key_id="test",
        aws_secret_access_key="test",
        endpoint_url="http://floci:4566",
    )
    mock_s3.put_object.assert_called_once_with(
        Bucket="mylex-images-staging",
        Key="word_images/pixabay_99.png",
        Body=b"staging-png-bytes",
        ContentType="image/png",
        CacheControl="public, max-age=31536000, immutable",
    )
