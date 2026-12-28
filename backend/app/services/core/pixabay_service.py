import json
import logging
import httpx
from app.core.config import settings
from app.core.exceptions import ExternalServiceError
from app.core.redis import redis_client

logger = logging.getLogger(__name__)

PIXABAY_CACHE_TTL_SECONDS = 86400  # 24 hours per Pixabay API terms


class PixabayService:
    """Service for searching images via the Pixabay REST API with 24h Redis caching."""

    BASE_URL = "https://pixabay.com/api/"

    def __init__(self):
        self.api_key = settings.PIXABAY_API_KEY

    @staticmethod
    def _cache_key(query: str, page: int, per_page: int) -> str:
        return f"pixabay:search:{query.lower()}:{page}:{per_page}"

    async def search_images(self, query: str, page: int = 1, per_page: int = 10) -> dict:
        """Search Pixabay images (cached 24h in Redis) and normalize results."""
        clean_query = query.strip()
        if not clean_query:
            return {"items": [], "total": 0}

        norm_page = max(1, page)
        norm_per_page = max(3, min(per_page, 50))
        cache_key = self._cache_key(clean_query, norm_page, norm_per_page)

        if redis_client is not None:
            try:
                cached = await redis_client.get(cache_key)
                if cached:
                    return json.loads(cached)
            except Exception as exc:
                logger.warning("Redis cache read failed for Pixabay (%s); continuing.", exc)

        if not self.api_key:
            raise ExternalServiceError("Pixabay API key is not configured.")

        params = {
            "key": self.api_key,
            "q": clean_query,
            "lang": "en",
            "safesearch": "true",
            "page": norm_page,
            "per_page": norm_per_page,
        }

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(self.BASE_URL, params=params)
        except httpx.RequestError as exc:
            logger.warning("Pixabay request failed: %s", exc)
            raise ExternalServiceError("Unable to reach Pixabay image service.") from exc

        if response.status_code == 429:
            logger.warning("Pixabay rate limit exceeded (429).")
            raise ExternalServiceError("Pixabay rate limit exceeded. Please try again in a moment.")
        if response.status_code in (400, 401, 403):
            logger.error("Pixabay API rejected request with status %s.", response.status_code)
            raise ExternalServiceError("Pixabay authentication or request configuration failed.")
        if response.status_code != 200:
            logger.error("Pixabay API returned unexpected status %s.", response.status_code)
            raise ExternalServiceError(
                f"Pixabay image service returned status {response.status_code}."
            )

        try:
            data = response.json()
        except ValueError as exc:
            logger.error("Pixabay API returned invalid JSON: %s", exc)
            raise ExternalServiceError("Invalid response received from Pixabay image service.") from exc
        items = []
        for hit in data.get("hits", []):
            link = hit.get("webformatURL") or hit.get("largeImageURL") or hit.get("previewURL")
            if not link:
                continue
            items.append({
                "pixabay_id": hit.get("id"),
                "page_url": hit.get("pageURL"),
                "link": link,
                "thumbnail": hit.get("previewURL") or link,
                "title": hit.get("tags") or clean_query,
            })

        result = {
            "items": items,
            "total": data.get("totalHits", len(items)),
        }

        if redis_client is not None:
            try:
                await redis_client.set(cache_key, json.dumps(result), ex=PIXABAY_CACHE_TTL_SECONDS)
            except Exception as exc:
                logger.warning("Redis cache write failed for Pixabay (%s); continuing.", exc)

        return result
