from backend.app.models.schemas import Outfit, OutfitItem, OutfitResponse
from backend.app.services.validator import validate_and_filter


def test_drops_hallucinated_items():
    resp = OutfitResponse(
        outfits=[
            Outfit(
                items=[
                    OutfitItem(item_id="real-1", reason="dead stock"),
                    OutfitItem(item_id="fake-99", reason="made up"),
                ],
                overall_reason="test",
            )
        ]
    )
    cleaned, rate = validate_and_filter(resp, {"real-1"})
    assert len(cleaned.outfits) == 1
    assert len(cleaned.outfits[0].items) == 1
    assert cleaned.outfits[0].items[0].item_id == "real-1"
    assert rate == 0.5


def test_drops_empty_outfits():
    resp = OutfitResponse(
        outfits=[Outfit(items=[OutfitItem(item_id="x", reason="x")], overall_reason="x")]
    )
    cleaned, rate = validate_and_filter(resp, set())
    assert cleaned.outfits == []
    assert rate == 1.0
