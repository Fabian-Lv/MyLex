import httpx
from app.core.config import settings
from app.core.exceptions import ExternalServiceError


class PixabayService:
    """Service for searching images via the Pixabay REST API."""

    BASE_URL = "https://pixabay.com/api/"

    def __init__(self):
        self.api_key = settings.PIXABAY_API_KEY

    async def search_images(self, query: str, page: int = 1, per_page: int = 10) -> dict:
        """Search Pixabay images and normalize results to {items, total}."""
        clean_query = query.strip()
        if not clean_query:
            return {"items": [], "total": 0}

        if not self.api_key:
            raise ExternalServiceError("Pixabay API key is not configured.")

        params = {
            "key": self.api_key,
            "q": clean_query,
            "lang": "en",
            "safesearch": "true",
            "page": max(1, page),
            "per_page": max(3, min(per_page, 50)),
        }

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(self.BASE_URL, params=params)
        except httpx.RequestError as exc:
            raise ExternalServiceError("Unable to reach Pixabay image service.") from exc

        if response.status_code != 200:
            raise ExternalServiceError(
                f"Pixabay image service returned status {response.status_code}."
            )

        data = response.json()
        items = []
        for hit in data.get("hits", []):
            link = hit.get("webformatURL") or hit.get("largeImageURL") or hit.get("previewURL")
            if not link:
                continue
            items.append({
                "link": link,
                "thumbnail": hit.get("previewURL") or link,
                "title": hit.get("tags") or clean_query,
            })

        return {
            "items": items,
            "total": data.get("totalHits", len(items)),
        }
