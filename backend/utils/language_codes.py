"""
Supported language codes for the translator.

These are ISO 639-1 codes that map to Argos Translate language packages.
"auto" is a special pseudo-code meaning "detect the source language
automatically" and is only valid as a source_language, never as a
target_language.

Add/remove entries here as you install more Argos language packages.
"""
from __future__ import annotations

SUPPORTED_LANGUAGES: dict[str, str] = {
    "auto": "Auto Detect",
    "en": "English",
    "hi": "Hindi",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "it": "Italian",
    "pt": "Portuguese",
    "ru": "Russian",
    "zh": "Chinese",
    "ja": "Japanese",
    "ko": "Korean",
    "ar": "Arabic",
    "bn": "Bengali",
    "ta": "Tamil",
    "te": "Telugu",
    "ur": "Urdu",
    "tr": "Turkish",
    "nl": "Dutch",
    "pl": "Polish",
    "vi": "Vietnamese",
}


def is_supported(code: str) -> bool:
    """Return True if `code` is a known language code (or 'auto')."""
    return code in SUPPORTED_LANGUAGES


def language_name(code: str) -> str:
    """Return the human-readable name for a language code."""
    return SUPPORTED_LANGUAGES.get(code, code)
