from typing import List, Optional
from pydantic import BaseModel


class ImageSearchItem(BaseModel):
    pixabay_id: Optional[int] = None
    page_url: Optional[str] = None
    link: str
    thumbnail: Optional[str] = None
    title: str = ""


class ImageSearchResponse(BaseModel):
    items: List[ImageSearchItem]
    total: int = 0
