from typing import List, Optional
from pydantic import BaseModel


class ImageSearchItem(BaseModel):
    link: str
    thumbnail: Optional[str] = None
    title: str = ""


class ImageSearchResponse(BaseModel):
    items: List[ImageSearchItem]
    total: int = 0
