from fastapi import Header, HTTPException

from backend.app.core.config import settings


async def get_current_user(authorization: str = Header(default="")) -> str:
    if settings.USE_MOCK_API:
        return settings.DEMO_USER_ID

    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing Bearer token")

    token = authorization.removeprefix("Bearer ").strip()
    try:
        from backend.app.core.supabase_client import get_supabase

        user = get_supabase().auth.get_user(token)
        if not user or not user.user:
            raise HTTPException(401, "Invalid token")
        return user.user.id
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(401, f"Auth failed: {e}")
