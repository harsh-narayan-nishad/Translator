"""Request validation for the /translate endpoint."""
from __future__ import annotations
from typing import Any
from exceptions.custom_exceptions import ValidationError
from utils.language_codes import is_supported

MAX_TEXT_LENGTH = 5000


def validate_translate_request(payload: dict[str, Any] | None) -> dict[str, str]:
    """Validate and normalize a /translate request body.

    Raises ValidationError (HTTP 400) with a clear message on any problem.
    Returns a clean dict with 'text', 'source_language', 'target_language'.
    """
    if not payload or not isinstance(payload, dict):
        raise ValidationError("Request body must be a JSON object.")

    text = payload.get("text")
    source_language = payload.get("source_language", "auto") or "auto"
    target_language = payload.get("target_language")

    if not text or not isinstance(text, str) or not text.strip():
        raise ValidationError("'text' is required and must be a non-empty string.")

    if len(text) > MAX_TEXT_LENGTH:
        raise ValidationError(f"'text' must be at most {MAX_TEXT_LENGTH} characters.")

    if not isinstance(source_language, str) or not is_supported(source_language):
        raise ValidationError(f"Unsupported source_language: '{source_language}'.")

    if not target_language or not isinstance(target_language, str):
        raise ValidationError("'target_language' is required and must be a string.")

    if target_language == "auto" or not is_supported(target_language):
        raise ValidationError(f"Unsupported target_language: '{target_language}'.")

    if source_language == target_language:
        raise ValidationError("source_language and target_language must differ.")

    return {
        "text": text.strip(),
        "source_language": source_language,
        "target_language": target_language,
    }
