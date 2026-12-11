from datetime import datetime, timedelta

from backend.app.services.stylist import build_user_prompt, enrich_wardrobe


def test_dead_stock_sorted_first():
    now = datetime.utcnow()
    items = [
        {"id": "a", "name": "Fresh", "last_worn_at": now.isoformat()},
        {
            "id": "b",
            "name": "Old",
            "last_worn_at": (now - timedelta(days=90)).isoformat(),
        },
        {"id": "c", "name": "Never", "last_worn_at": None},
    ]
    out = enrich_wardrobe(items)
    assert out[0]["id"] == "c"  # never worn first
    assert out[1]["id"] == "b"  # then oldest
    assert out[2]["id"] == "a"  # then freshest


def test_prompt_includes_recency():
    items = enrich_wardrobe([{"id": "x", "name": "X", "last_worn_at": None}])
    prompt = build_user_prompt(items)
    assert "9999" in prompt
    assert "x" in prompt
