"""Application settings, loaded from environment / .env."""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./duolingo.db"
    cors_origins: str = "http://localhost:3000,http://192.168.1.137:3000"
    default_user_id: int = 1
    enable_dev_endpoints: bool = True
    auto_seed: bool = True  # seed demo content on startup if the DB is empty

    # Game rules (kept here so they are tweakable and testable)
    max_hearts: int = 5
    heart_regen_hours: int = 4
    base_lesson_xp: int = 10
    perfect_lesson_bonus_xp: int = 5
    legendary_lesson_xp: int = 20
    legendary_time_limit_seconds: int = 240
    lesson_gems_reward: int = 5
    refill_cost_gems: int = 350


    # AI "explain my mistake" (OpenAI). Empty key = feature reports itself unavailable.
    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    openai_base_url: str = "https://api.openai.com/v1"
    explain_max_per_attempt: int = 5
    explain_timeout_seconds: float = 15.0
    
    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
