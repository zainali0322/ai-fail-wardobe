from fastapi import APIRouter, Depends, HTTPException

from backend.app.core.config import settings
from backend.app.core.security import get_current_user
from backend.app.core.supabase_client import get_supabase
from backend.app.models.schemas import GeneratedOutfit, OutfitGenerateRequest
from backend.app.services import gemini, stylist, validator

router = APIRouter(prefix="/outfits", tags=["outfits"])


@router.post("/generate", response_model=list[GeneratedOutfit])
async def generate_outfits(
    body: OutfitGenerateRequest,
    user_id: str = Depends(get_current_user),
):
    if settings.USE_MOCK_API:
        from backend.app.api.routes.wardrobe import _mock_items

        items = _mock_items
    else:
        sb = get_supabase()
        res = (
            sb.table("wardrobe_items")
            .select("id,name,category,color,season,last_worn_at")
            .eq("user_id", user_id)
            .execute()
        )
        items = res.data or []

    if len(items) < 2:
        raise HTTPException(400, "Add at least 2 items first.")

    honest = (
        body.honest_mode
        if body.honest_mode is not None
        else settings.HONEST_MODE_DEFAULT
    )
    enriched = stylist.enrich_wardrobe(items)
    system = stylist.build_system_prompt(honest)
    user_prompt = stylist.build_user_prompt(enriched, count=3)

    raw = gemini.generate_outfits(system, user_prompt)
    cleaned, _ = validator.validate_and_filter(raw, {item["id"] for item in items})

    by_id = {item["id"]: item for item in items}
    results: list[GeneratedOutfit] = []
    for outfit in cleaned.outfits:
        details = [
            {**by_id[outfit_item.item_id], "reason": outfit_item.reason}
            for outfit_item in outfit.items
            if outfit_item.item_id in by_id
        ]
        results.append(
            GeneratedOutfit(
                items=details,
                overall_reason=outfit.overall_reason,
                honest_mode=honest,
            )
        )

    return results
