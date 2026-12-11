from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_KEY: str = ""
    GEMINI_API_KEY: str = ""

    STYLIST_MODE: str = "dead_stock"
    HONEST_MODE_DEFAULT: bool = False
    BG_REMOVAL_MODE: str = "client"
    USE_MOCK_API: bool = True
    DEMO_USER_ID: str = "00000000-0000-0000-0000-000000000000"
    MODEL_PATH: str = "backend/models/u2netp.onnx"


settings = Settings()
