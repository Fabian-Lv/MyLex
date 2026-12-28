import logging
import os
from typing import Dict, List, Optional

from app.core.config import settings
from app.core.paths import DATA_DIR

logger = logging.getLogger(__name__)


class StorageService:
    """
    Dual storage abstraction for media/audio assets:
    - Local (`ENVIRONMENT == "local"`): reads/writes under `DATA_DIR` and serves `/static/...`
    - Staging/Production (`ENVIRONMENT in ("production", "staging")`): reads/writes in S3 (or Floci) and returns CDN/S3 URLs.
    """

    def __init__(self) -> None:
        self._s3_client = None
        self._list_cache: Dict[str, List[str]] = {}

    @property
    def is_production(self) -> bool:
        return settings.ENVIRONMENT in ("production", "staging")

    @staticmethod
    def _normalize_key(key: str) -> str:
        return key.replace("\\", "/").lstrip("/")

    def _local_path(self, key: str) -> str:
        norm = self._normalize_key(key)
        return os.path.join(DATA_DIR, *norm.split("/"))

    def _get_s3_client(self):
        if self._s3_client is None:
            import boto3

            client_kwargs: Dict[str, str] = {}
            if settings.AWS_REGION:
                client_kwargs["region_name"] = settings.AWS_REGION
            if settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY:
                client_kwargs["aws_access_key_id"] = settings.AWS_ACCESS_KEY_ID
                client_kwargs["aws_secret_access_key"] = settings.AWS_SECRET_ACCESS_KEY
            if getattr(settings, "AWS_ENDPOINT_URL", None):
                client_kwargs["endpoint_url"] = settings.AWS_ENDPOINT_URL
            self._s3_client = boto3.client("s3", **client_kwargs)
        return self._s3_client

    def get_url(self, key: str) -> str:
        norm = self._normalize_key(key)
        if self.is_production:
            cdn_base = (settings.ASSETS_CDN_URL or "").rstrip("/")
            if cdn_base:
                return f"{cdn_base}/{norm}"
            bucket = settings.AWS_S3_BUCKET or ""
            region = settings.AWS_REGION or "us-east-1"
            if bucket:
                return f"https://{bucket}.s3.{region}.amazonaws.com/{norm}"
            return f"/{norm}"
        return f"/static/{norm}"

    def exists(self, key: str, local_path: Optional[str] = None) -> bool:
        norm = self._normalize_key(key)
        if not self.is_production:
            return os.path.exists(local_path or self._local_path(norm))

        bucket = settings.AWS_S3_BUCKET
        if not bucket:
            logger.warning("AWS_S3_BUCKET is not configured; storage.exists() returning False.")
            return False

        try:
            self._get_s3_client().head_object(Bucket=bucket, Key=norm)
            return True
        except Exception as exc:
            code = ""
            response = getattr(exc, "response", None)
            if isinstance(response, dict):
                code = str(response.get("Error", {}).get("Code", ""))
            if code not in ("404", "NoSuchKey", "NotFound"):
                logger.warning(f"S3 head_object failed for {norm}: {exc}")
            return False

    def upload_bytes(
        self,
        key: str,
        data: bytes,
        content_type: str = "audio/mpeg",
        local_path: Optional[str] = None,
    ) -> str:
        norm = self._normalize_key(key)
        if not self.is_production:
            filepath = local_path or self._local_path(norm)
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, "wb") as f:
                f.write(data)
            return self.get_url(norm)

        bucket = settings.AWS_S3_BUCKET
        if not bucket:
            raise RuntimeError("AWS_S3_BUCKET must be configured in production.")

        self._get_s3_client().put_object(
            Bucket=bucket,
            Key=norm,
            Body=data,
            ContentType=content_type,
        )
        # Invalidate cached listings for parent prefix if any
        parent_prefix = norm.rsplit("/", 1)[0] + "/" if "/" in norm else ""
        self._list_cache.pop(parent_prefix, None)
        return self.get_url(norm)

    def list_files(
        self,
        prefix: str,
        suffix: str = "",
        use_cache: bool = False,
    ) -> List[str]:
        norm_prefix = self._normalize_key(prefix)
        if norm_prefix and not norm_prefix.endswith("/"):
            norm_prefix += "/"

        if not self.is_production:
            local_dir = self._local_path(norm_prefix.rstrip("/"))
            if not os.path.isdir(local_dir):
                return []
            results: List[str] = []
            for fname in sorted(os.listdir(local_dir)):
                if suffix and not fname.endswith(suffix):
                    continue
                full_path = os.path.join(local_dir, fname)
                if os.path.isfile(full_path):
                    results.append(f"{norm_prefix}{fname}")
            return results

        cache_key = f"{norm_prefix}|{suffix}"
        if use_cache and cache_key in self._list_cache:
            return list(self._list_cache[cache_key])

        bucket = settings.AWS_S3_BUCKET
        if not bucket:
            logger.warning("AWS_S3_BUCKET is not configured; storage.list_files() returning [].")
            return []

        results = []
        try:
            client = self._get_s3_client()
            paginator = client.get_paginator("list_objects_v2")
            for page in paginator.paginate(Bucket=bucket, Prefix=norm_prefix):
                for obj in page.get("Contents", []):
                    obj_key = obj.get("Key", "")
                    if not obj_key or obj_key.endswith("/"):
                        continue
                    if suffix and not obj_key.endswith(suffix):
                        continue
                    results.append(obj_key)
            results.sort()
            if use_cache:
                self._list_cache[cache_key] = results
        except Exception as exc:
            logger.warning(f"S3 list_objects_v2 failed for prefix {norm_prefix}: {exc}")
        return results


storage_service = StorageService()
