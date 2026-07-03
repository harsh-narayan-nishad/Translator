"""
Application configuration module.

Defines configuration classes for different environments (development,
testing, production). NO credentials, API keys, or database URIs are
required to run this application in development mode.
"""
from __future__ import annotations
import os
from typing import Type


class BaseConfig:
    """Base configuration shared across all environments."""

    APP_NAME: str = "Translator API"
    API_VERSION: str = "v1"

    # Flask requires a SECRET_KEY for some internals (sessions/flash).
    # This app has no auth/sessions, so a safe local default is fine.
    # Override via env var only if you later add session-based features.
    SECRET_KEY: str = os.environ.get("SECRET_KEY", "dev-secret-key-not-for-production")

    DEBUG: bool = False
    TESTING: bool = False

    # CORS - open by default for local frontend development.
    CORS_ORIGINS: str = os.environ.get("CORS_ORIGINS", "*")

    # Repository selection: "memory" (default, no setup needed) or
    # "database" (placeholder — see repositories/database_repository.py).
    REPOSITORY_TYPE: str = os.environ.get("REPOSITORY_TYPE", "memory")
    DATABASE_URI: str = os.environ.get("DATABASE_URI", "")

    # Logging
    LOG_LEVEL: str = os.environ.get("LOG_LEVEL", "INFO")

    # JSON formatting
    JSONIFY_PRETTYPRINT_REGULAR: bool = True


class DevelopmentConfig(BaseConfig):
    DEBUG = True


class TestingConfig(BaseConfig):
    TESTING = True
    REPOSITORY_TYPE = "memory"


class ProductionConfig(BaseConfig):
    """
    Production configuration.

    To use a real database in production:
      1. Set REPOSITORY_TYPE=database
      2. Set DATABASE_URI=<your mongodb/postgres/mysql connection string>
      3. Implement the methods in repositories/database_repository.py

    None of this is required for local development.
    """
    DEBUG = False


CONFIG_MAP: dict[str, Type[BaseConfig]] = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def get_config(env: str | None = None) -> Type[BaseConfig]:
    """Resolve a config class from an environment name (or FLASK_ENV)."""
    env = env or os.environ.get("FLASK_ENV", "development")
    return CONFIG_MAP.get(env, DevelopmentConfig)
