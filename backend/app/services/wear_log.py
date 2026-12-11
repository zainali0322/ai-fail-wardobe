from backend.app.core.supabase_client import get_supabase


def log_wear(item_ids: list[str], user_id: str) -> dict:
    """Insert wear log rows. DB trigger updates last_worn_at automatically."""
    sb = get_supabase()
    rows = [{"item_id": item_id, "user_id": user_id} for item_id in item_ids]
    res = sb.table("wardrobe_item_wear_logs").insert(rows).execute()
    return {"status": "ok", "count": len(res.data)}
