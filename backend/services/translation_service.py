"""
Translation service — wraps Argos Translate (offline, open-source, no API
key or credentials required) and exposes a simple translate() method.

On first use for a given language pair, the required Argos language
package is downloaded once (requires internet the first time only) and
cached locally by argostranslate (under ~/.local/share/argos-translate).
After that, translation runs fully offline.

Language auto-detection uses `langdetect`, also open-source and local —
no external API calls, no credentials.
"""
from __future__ import annotations
import threading
from typing import Optional

from repositories.base_repository import BaseRepository
from models.translation import Translation
from exceptions.custom_exceptions import TranslationError, LanguageNotSupportedError
from utils.logger import setup_logger

logger = setup_logger(__name__)

_install_lock = threading.Lock()
_installed_pairs: set[tuple[str, str]] = set()


def _detect_language(text: str) -> str:
    """Best-effort language detection using langdetect (offline)."""
    try:
        from langdetect import detect, DetectorFactory

        DetectorFactory.seed = 0  # deterministic results
        return detect(text)
    except Exception as exc:  # pragma: no cover - defensive fallback
        logger.warning("Language detection failed, defaulting to 'en': %s", exc)
        return "en"


def _ensure_package_installed(from_code: str, to_code: str) -> None:
    """Ensure the Argos Translate package for from_code -> to_code exists.

    Downloads/installs it the first time it's needed. Subsequent calls for
    the same pair are instant (cached in _installed_pairs and on disk).
    """
    pair = (from_code, to_code)
    if pair in _installed_pairs:
        return

    with _install_lock:
        if pair in _installed_pairs:
            return
        try:
            import argostranslate.package as package

            installed = package.get_installed_packages()
            if any(p.from_code == from_code and p.to_code == to_code for p in installed):
                _installed_pairs.add(pair)
                return

            logger.info("Installing Argos Translate package %s -> %s ...", from_code, to_code)
            package.update_package_index()
            available = package.get_available_packages()
            match = next(
                (p for p in available if p.from_code == from_code and p.to_code == to_code),
                None,
            )
            if match is None:
                raise LanguageNotSupportedError(
                    f"No Argos Translate package available for {from_code} -> {to_code}."
                )
            download_path = match.download()
            package.install_from_path(download_path)
            _installed_pairs.add(pair)
            logger.info("Installed Argos Translate package %s -> %s", from_code, to_code)
        except LanguageNotSupportedError:
            raise
        except Exception as exc:
            raise TranslationError(
                f"Failed to install translation package for {from_code} -> {to_code}: {exc}"
            ) from exc


class TranslationService:
    """Service layer: translation business logic, decoupled from Flask
    routes and from the concrete storage backend (repository injected).
    """

    def __init__(self, repository: BaseRepository) -> None:
        self._repository = repository

    def translate(self, text: str, source_language: str, target_language: str) -> Translation:
        detected_language: Optional[str] = None
        actual_source = source_language

        if source_language == "auto":
            detected_language = _detect_language(text)
            actual_source = detected_language

        translated_text = self._run_translation(text, actual_source, target_language)

        translation = Translation(
            source_text=text,
            translated_text=translated_text,
            source_language=source_language,
            target_language=target_language,
            detected_language=detected_language or actual_source,
        )
        self._repository.add(translation)
        return translation

    @staticmethod
    def _run_translation(text: str, from_code: str, to_code: str) -> str:
        if from_code == to_code:
            return text
        try:
            import argostranslate.translate as translate

            _ensure_package_installed(from_code, to_code)
            return translate.translate(text, from_code, to_code)
        except LanguageNotSupportedError:
            raise
        except Exception as exc:
            raise TranslationError(f"Translation failed: {exc}") from exc
