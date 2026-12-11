from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from backend.app.core.config import settings
from backend.app.core.security import get_current_user

router = APIRouter(prefix="/upload", tags=["upload"])

ALLOWED = {"image/jpeg", "image/png", "image/webp"}
MAX_BYTES = 8 * 1024 * 1024


@router.post("/garment")
async def upload_garment(
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user),
):
    if file.content_type not in ALLOWED:
        raise HTTPException(400, f"Unsupported: {file.content_type}")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Too large (max 8MB)")

    if settings.USE_MOCK_API:
        return {"url": "mock://garment.png", "bytes": len(data)}

    from backend.app.core.supabase_client import get_supabase
    from backend.app.services.bg_removal import remove_background

    if settings.BG_REMOVAL_MODE == "server":
        try:
            data = remove_background(data)
        except Exception as e:
            raise HTTPException(500, f"BG removal failed: {e}")

    sb = get_supabase()
    path = f"{user_id}/{file.filename}"
    sb.storage.from_("garments").upload(
        path, data, {"content-type": "image/png", "upsert": "true"}
    )
    return {"url": sb.storage.from_("garments").get_public_url(path), "bytes": len(data)}
