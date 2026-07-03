"""Custom application exceptions.

Using typed exceptions (instead of raising generic Exception or returning
ad-hoc error dicts from routes) lets the middleware error handler map every
failure to a consistent JSON response with the right HTTP status code.
"""
from __future__ import annotations
from typing import Any, Optional


class AppException(Exception):
    """Base class for all application-level exceptions."""

    status_code: int = 500

    def __init__(
        self,
        message: str,
        status_code: Optional[int] = None,
        payload: Optional[dict[str, Any]] = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        if status_code is not None:
            self.status_code = status_code
        self.payload = payload or {}

    def to_dict(self) -> dict[str, Any]:
        result = dict(self.payload)
        result["error"] = self.message
        return result


class ValidationError(AppException):
    """Raised when request input fails validation."""
    status_code = 400


class LanguageNotSupportedError(AppException):
    """Raised when a requested language / language pair isn't supported."""
    status_code = 400


class TranslationError(AppException):
    """Raised when the underlying translation engine fails."""
    status_code = 502


class NotFoundError(AppException):
    """Raised when a requested resource doesn't exist."""
    status_code = 404


class RepositoryNotImplementedError(AppException):
    """Raised by placeholder repository methods (e.g. DatabaseRepository)."""
    status_code = 501
