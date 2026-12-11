from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class WardrobeItemCreate(BaseModel):
    name: str
    category: Literal["top", "bottom", "outerwear", "shoes", "accessory", "dress"]
    color: str | None = None
    season: str | None = None
    image_url: str | None = None


class WardrobeItem(BaseModel):
    id: str
    user_id: str
    name: str
    category: str
    color: str | None = None
    season: str | None = None
    image_url: str | None = None
    last_worn_at: datetime | None = None
    created_at: datetime | None = None


class WearEvent(BaseModel):
    item_ids: list[str] = Field(..., min_length=1)


class OutfitItem(BaseModel):
    item_id: str
    reason: str


class Outfit(BaseModel):
    items: list[OutfitItem]
    overall_reason: str


class OutfitResponse(BaseModel):
    outfits: list[Outfit]


class OutfitGenerateRequest(BaseModel):
    honest_mode: bool | None = None


class GeneratedOutfit(BaseModel):
    items: list[dict]
    overall_reason: str
    honest_mode: bool
