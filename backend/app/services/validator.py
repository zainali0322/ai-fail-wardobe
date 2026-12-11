from backend.app.models.schemas import OutfitResponse


def validate_and_filter(response: OutfitResponse, wardrobe_ids: set[str]):
    cleaned = []
    for outfit in response.outfits:
        valid = [item for item in outfit.items if item.item_id in wardrobe_ids]
        if valid:
            cleaned.append(outfit.model_copy(update={"items": valid}))

    total = sum(len(outfit.items) for outfit in response.outfits)
    kept = sum(len(outfit.items) for outfit in cleaned)
    rate = (total - kept) / total if total else 0.0

    return response.model_copy(update={"outfits": cleaned}), rate
