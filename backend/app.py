"""
Application entry point / factory.

Run with:  python app.py
No environment variables, credentials, or database are required.
"""
from __future__ import annotations
from flask import Flask

from config import get_config
from routes.health_routes import health_bp
from routes.translate_routes import translate_bp
from middleware.error_handler import register_error_handlers
from middleware.cors_middleware import configure_cors
from utils.logger import setup_logger


def create_app(env: str | None = None) -> Flask:
    """Application factory — builds and configures the Flask app."""
    config_cls = get_config(env)
    app = Flask(__name__)
    app.config.from_object(config_cls)

    logger = setup_logger(level=app.config.get("LOG_LEVEL", "INFO"))
    logger.info(
        "Starting %s (repository=%s, debug=%s)",
        app.config.get("APP_NAME"),
        app.config.get("REPOSITORY_TYPE"),
        app.config.get("DEBUG"),
    )

    configure_cors(app, origins=app.config.get("CORS_ORIGINS", "*"))

    app.register_blueprint(health_bp)
    app.register_blueprint(translate_bp)

    register_error_handlers(app)

    return app


app = create_app()

if __name__ == "__main__":
    # host=0.0.0.0 so it's reachable from a frontend running elsewhere
    # (e.g. Docker, another device on the LAN) as well as localhost.
    app.run(host="0.0.0.0", port=5000, debug=app.config.get("DEBUG", True))
