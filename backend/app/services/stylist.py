from datetime import datetime

DEAD_STOCK_PROMPT = """
You are a strict, anti-consumption wardrobe optimizer.

HARD RULES:
1. You may ONLY recommend items from the provided wardrobe JSON. Never invent items.
2. Prioritize items with the HIGHEST days_since_worn value.
3. If a suggested outfit uses an item worn in the last 3 days, reject it.
4. Do NOT suggest the user buy anything. Ever.
5. Explain in one short sentence WHY each item was chosen.
6. If no valid combination exists, return an empty outfits list.
7. Every item_id in the output MUST exist in the wardrobe JSON.
"""

HONEST_ADDENDUM = """
HONESTY MODE IS ON. Be direct, not cruel.
- If colors clash, name the two colors and explain why.
- Never say "great choice" or "love it".
"""


def build_system_prompt(honest_mode: bool) -> str:
    prompt = DEAD_STOCK_PROMPT
    if honest_mode:
        prompt += "\n" + HONEST_ADDENDUM
    return prompt


def enrich_wardrobe(items: list[dict]) -> list[dict]:
    now = datetime.utcnow()
    for item in items:
        last = item.get("last_worn_at")
        if last:
            try:
                dt = datetime.fromisoformat(str(last).replace("Z", "+00:00")).replace(
                    tzinfo=None
                )
                item["days_since_worn"] = (now - dt).days
            except Exception:
                item["days_since_worn"] = 0
        else:
            item["days_since_worn"] = 9999
    items.sort(key=lambda x: x["days_since_worn"], reverse=True)
    return items


def build_user_prompt(items: list[dict], count: int = 3) -> str:
    slim = [
        {
            "id": item["id"],
            "name": item.get("name"),
            "category": item.get("category"),
            "color": item.get("color"),
            "days_since_worn": item["days_since_worn"],
        }
        for item in items
    ]
    return f"Wardrobe (dead stock first):\n{slim}\n\nSuggest exactly {count} outfits."
