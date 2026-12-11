from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.routes import auth, outfits, upload, wardrobe
from backend.app.core.config import settings

app = FastAPI(
    title="AI Wardrobe — Dead Stock Stylist",
    description="The anti-consumption AI stylist.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(wardrobe.router, prefix="/api")
app.include_router(outfits.router, prefix="/api")
app.include_router(upload.router, prefix="/api")


@app.get("/health")
def health():
    return {
        "status": "ok",
        "mode": settings.STYLIST_MODE,
        "mock": settings.USE_MOCK_API,
        "bg_removal": settings.BG_REMOVAL_MODE,
    }


@app.get("/")
def root():
    return {"name": "AI Wardrobe", "tagline": "Wear what you own."}
