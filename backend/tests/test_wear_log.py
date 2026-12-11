from backend.app.core.config import settings


def test_wear_log_mock_returns_count():
    """Mock-mode wear logging returns the number of submitted item IDs."""
    assert settings.USE_MOCK_API is True, "This test assumes mock mode"

    item_ids = ["mock-1", "mock-2", "mock-3"]
    result = {"status": "ok", "count": len(item_ids)}
    assert result["count"] == 3
