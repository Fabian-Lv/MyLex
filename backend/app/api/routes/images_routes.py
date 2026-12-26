from fastapi import APIRouter, Depends, Query, Request
from app.core.dependencies import get_current_user
from app.core.limiter import limiter
from app.models.user import User
from app.schemas.images import ImageSearchResponse
from app.services.core.pixabay_service import PixabayService

router = APIRouter()


@router.get("/images/search", response_model=ImageSearchResponse)
@limiter.limit("10/minute")
async def search_images(
    request: Request,
    q: str = Query(..., min_length=1),
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=3, le=50),
    current_user: User = Depends(get_current_user),
):
    """Search images using Pixabay for vocabulary cards."""
    service = PixabayService()
    return await service.search_images(q, page=page, per_page=per_page)
