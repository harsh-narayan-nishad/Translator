"""
Abstract repository interface.

Every concrete repository (MemoryRepository, DatabaseRepository, ...) must
implement this interface. Business logic (the service layer) depends only
on this abstraction — never on a concrete implementation — which is what
allows the storage backend to be swapped later without touching any other
part of the application (Repository Pattern / Dependency Inversion).
"""
from __future__ import annotations
from abc import ABC, abstractmethod
from typing import Optional
from models.translation import Translation


class BaseRepository(ABC):
    """Interface all translation-record repositories must implement."""

    @abstractmethod
    def add(self, translation: Translation) -> Translation:
        """Persist a new translation record and return it."""
        raise NotImplementedError

    @abstractmethod
    def get_by_id(self, translation_id: str) -> Optional[Translation]:
        """Fetch a single translation record by id, or None."""
        raise NotImplementedError

    @abstractmethod
    def get_all(self, limit: int = 50) -> list[Translation]:
        """Fetch the most recent translation records, newest first."""
        raise NotImplementedError

    @abstractmethod
    def delete(self, translation_id: str) -> bool:
        """Delete a translation record. Returns True if it existed."""
        raise NotImplementedError

    @abstractmethod
    def clear(self) -> None:
        """Remove all stored translation records."""
        raise NotImplementedError
