"""Translation endpoints: /translate, /languages, /history."""
from __future__ import annotations
from flask import Blueprint, current_app, jsonify, request

from schemas.translate_schema import validate_translate_request
from utils.language_codes import SUPPORTED_LANGUAGES
from services.translation_service import TranslationService
from repositories import get_repository

translate_bp = Blueprint("translate", __name__)


def _get_service() -> TranslationService:
    """Build a TranslationService with the repository configured for the
    running app (dependency injection — the route doesn't know or care
    whether it's memory-backed or database-backed)."""
    repo = get_repository(
        repository_type=current_app.config.get("REPOSITORY_TYPE", "memory"),
        database_uri=current_app.config.get("DATABASE_URI", ""),
    )
    return TranslationService(repository=repo)


@translate_bp.post("/translate")
def translate_text():
    payload = request.get_json(silent=True)
    validated = validate_translate_request(payload)

    service = _get_service()
    result = service.translate(
        text=validated["text"],
        source_language=validated["source_language"],
        target_language=validated["target_language"],
    )

    return jsonify({
        "translated_text": result.translated_text,
        "detected_language": result.detected_language,
    }), 200


@translate_bp.get("/languages")
def get_supported_languages():
    return jsonify({"languages": SUPPORTED_LANGUAGES}), 200


@translate_bp.get("/history")
def get_history():
    """Bonus endpoint: recent translations, backed by the repository."""
    repo = get_repository(
        repository_type=current_app.config.get("REPOSITORY_TYPE", "memory"),
        database_uri=current_app.config.get("DATABASE_URI", ""),
    )
    items = repo.get_all(limit=50)
    return jsonify({"history": [t.to_dict() for t in items]}), 200
