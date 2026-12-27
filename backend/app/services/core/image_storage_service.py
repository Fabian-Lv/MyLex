import logging
import os
import uuid
from typing import Optional
from urllib.parse import urlparse

import httpx

from app.core.config import settings
from app.core.exceptions import ExternalServiceError, ValidationError
from app.core.paths import DATA_DIR

logger = logging.getLogger(__name__)

MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB

CONTENT_TYPE_EXT = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


class ImageStorageService:
    """Downloads Pixabay images to local storage (dev) or S3 + CloudFront (prod)."""

    FOLDER = "word_images"

    def __init__(self) -> None:
        self._s3_client = None

    @property
    def is_production(self) -> bool:
        return settings.ENVIRONMENT in ("production", "staging")

    @staticmethod
    def is_pixabay_url(url: Optional[str]) -> bool:
        if not url:
            return False
        try:
            parsed = urlparse(url.strip())
        except ValueError:
            return False
        if parsed.username or parsed.password:
            return False
        host = (parsed.hostname or "").lower()
        return parsed.scheme == "https" and (host == "pixabay.com" or host.endswith(".pixabay.com"))

    def _get_s3_client(self):
        if self._s3_client is None:
            import boto3

            client_kwargs = {}
            if settings.AWS_REGION:
                client_kwargs["region_name"] = settings.AWS_REGION
            if settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY:
                client_kwargs["aws_access_key_id"] = settings.AWS_ACCESS_KEY_ID
                client_kwargs["aws_secret_access_key"] = settings.AWS_SECRET_ACCESS_KEY
            if getattr(settings, "AWS_ENDPOINT_URL", None):
                client_kwargs["endpoint_url"] = settings.AWS_ENDPOINT_URL
            self._s3_client = boto3.client("s3", **client_kwargs)
        return self._s3_client

    def _build_public_url(self, key: str, bucket: str) -> str:
        if self.is_production:
            cdn_base = (settings.ASSETS_CDN_URL or "").rstrip("/")
            if cdn_base:
                return f"{cdn_base}/{key}"
            region = settings.AWS_REGION or "us-east-1"
            return f"https://{bucket}.s3.{region}.amazonaws.com/{key}"

        backend_base = (settings.BACKEND_BASE_URL or "").rstrip("/")
        if backend_base:
            return f"{backend_base}/static/{key}"
        return f"/static/{key}"

    async def _download_pixabay_bytes(self, url: str) -> tuple[bytes, str, str]:
        """Stream-download an image from Pixabay enforcing host, type, and size limits."""
        try:
            async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
                async with client.stream("GET", url.strip()) as response:
                    if response.status_code != 200:
                        raise ExternalServiceError(
                            f"Failed to download Pixabay image (status {response.status_code})."
                        )

                    final_url = str(response.url) if getattr(response, "url", None) else url
                    if not self.is_pixabay_url(final_url):
                        raise ValidationError("Redirected image URL is not an allowed Pixabay host.")

                    content_type = response.headers.get("content-type", "").split(";")[0].strip().lower()
                    ext = CONTENT_TYPE_EXT.get(content_type)
                    if not ext:
                        raise ValidationError("Downloaded Pixabay asset is not a supported image type.")

                    content_length = response.headers.get("content-length")
                    if content_length and content_length.isdigit() and int(content_length) > MAX_IMAGE_BYTES:
                        raise ValidationError("Downloaded Pixabay image exceeds the 5 MB size limit.")

                    chunks = []
                    total = 0
                    async for chunk in response.aiter_bytes():
                        total += len(chunk)
                        if total > MAX_IMAGE_BYTES:
                            raise ValidationError("Downloaded Pixabay image exceeds the 5 MB size limit.")
                        chunks.append(chunk)

                    data = b"".join(chunks)
        except httpx.RequestError as exc:
            raise ExternalServiceError("Unable to download image from Pixabay.") from exc

        if not data:
            raise ValidationError("Downloaded Pixabay image is empty.")

        return data, content_type, ext

    async def persist_image_if_pixabay(
        self,
        url: Optional[str],
        pixabay_id: Optional[int] = None,
    ) -> Optional[str]:
        """Download a Pixabay image to our own storage to avoid permanent hotlinking."""
        if not url or not self.is_pixabay_url(url):
            return url

        data, content_type, ext = await self._download_pixabay_bytes(url)

        safe_id = pixabay_id if isinstance(pixabay_id, int) and pixabay_id > 0 else None
        filename = f"pixabay_{safe_id}{ext}" if safe_id else f"{uuid.uuid4().hex}{ext}"
        key = f"{self.FOLDER}/{filename}"

        if self.is_production:
            bucket = settings.IMAGES_S3_BUCKET or settings.AWS_S3_BUCKET
            if not bucket:
                raise ExternalServiceError("IMAGES_S3_BUCKET is not configured.")
            try:
                s3 = self._get_s3_client()
                s3.put_object(
                    Bucket=bucket,
                    Key=key,
                    Body=data,
                    ContentType=content_type,
                    CacheControl="public, max-age=31536000, immutable",
                )
            except Exception as exc:
                logger.error("Failed to upload Pixabay image to S3 (%s): %s", bucket, exc)
                raise ExternalServiceError("Failed to store the selected image.") from exc
            return self._build_public_url(key, bucket)

        try:
            target_dir = os.path.join(DATA_DIR, self.FOLDER)
            os.makedirs(target_dir, exist_ok=True)
            local_path = os.path.join(target_dir, filename)
            with open(local_path, "wb") as f:
                f.write(data)
        except OSError as exc:
            logger.error("Failed to write Pixabay image locally (%s): %s", key, exc)
            raise ExternalServiceError("Failed to store the selected image.") from exc

        return self._build_public_url(key, bucket="")
