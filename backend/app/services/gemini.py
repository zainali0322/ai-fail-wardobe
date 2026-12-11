from google import genai
from google.genai import types

from backend.app.core.config import settings
from backend.app.models.schemas import Outfit, OutfitItem, OutfitResponse

_client: genai.Client | None = None


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        _client = genai.Client(api_key=settings.GEMINI_API_KEY)
    return _client


def generate_outfits(system_prompt: str, user_prompt: str) -> OutfitResponse:
    if settings.USE_MOCK_API:
        return _mock_response()

    response = _get_client().models.generate_content(
        model="gemini-2.0-flash",
        contents=user_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_prompt,
            temperature=0.7,
            response_mime_type="application/json",
            response_schema=OutfitResponse,
        ),
    )
    return OutfitResponse.model_validate_json(response.text)


def _mock_response() -> OutfitResponse:
    return OutfitResponse(
        outfits=[
            Outfit(
                items=[
                    OutfitItem(item_id="mock-1", reason="Unworn 180 days"),
                    OutfitItem(item_id="mock-2", reason="Unworn 150 days"),
                ],
                overall_reason="Forcing your two oldest dead-stock items together.",
            )
        ]
    )
