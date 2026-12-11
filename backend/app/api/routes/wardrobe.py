from fastapi import APIRouter, Depends, HTTPException

from backend.app.core.config import settings
from backend.app.core.security import get_current_user
from backend.app.core.supabase_client import get_supabase
from backend.app.models.schemas import WardrobeItem, WardrobeItemCreate, WearEvent

router = APIRouter(prefix="/wardrobe", tags=["wardrobe"])

_mock_items: list[dict] = []


@router.post("/items", response_model=WardrobeItem)
async def add_item(item: WardrobeItemCreate, user_id: str = Depends(get_current_user)):
    if settings.USE_MOCK_API:
        new = {
            "id": f"mock-{len(_mock_items) + 1}",
            "user_id": user_id,
            **item.model_dump(),
        }
        _mock_items.append(new)
        return new
    sb = get_supabase()
    payload = {**item.model_dump(), "user_id": user_id}
    res = sb.table("wardrobe_items").insert(payload).execute()
    if not res.data:
        raise HTTPException(500, "Insert failed")
    return res.data[0]


@router.get("/items", response_model=list[WardrobeItem])
async def list_items(user_id: str = Depends(get_current_user)):
    if settings.USE_MOCK_API:
        return _mock_items
    sb = get_supabase()
    res = (
        sb.table("wardrobe_items")
        .select("*")
        .eq("user_id", user_id)
        .order("last_worn_at", desc=False, nullsfirst=True)
        .execute()
    )
    return res.data


@router.delete("/items/{item_id}")
async def delete_item(item_id: str, user_id: str = Depends(get_current_user)):
    if settings.USE_MOCK_API:
        global _mock_items
        _mock_items = [item for item in _mock_items if item["id"] != item_id]
        return {"status": "deleted"}
    sb = get_supabase()
    sb.table("wardrobe_items").delete().eq("id", item_id).eq(
        "user_id", user_id
    ).execute()
    return {"status": "deleted"}


@router.post("/mark-worn")
async def mark_worn(event: WearEvent, user_id: str = Depends(get_current_user)):
    if settings.USE_MOCK_API:
        return {"status": "ok", "count": len(event.item_ids)}
    from backend.app.services.wear_log import log_wear

    return log_wear(event.item_ids, user_id)
