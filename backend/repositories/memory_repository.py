"""
In-memory implementation of BaseRepository.

Stores translation records in a plain Python dict, guarded by a lock for
thread safety (Flask's dev server can handle concurrent requests). Data is
NOT persisted across restarts — this is intentional: the whole point of
this repository is to let the app run with zero credentials and zero
external dependencies during development.
"""
from __future__ import annotations
import threading
from typing import Optional
from repositories.base_repository import BaseRepository
from models.translation import Translation


class MemoryRepository(BaseRepository):
    """Simple thread-safe in-memory store, keyed by translation id."""

    def __init__(self) -> None:
        self._store: dict[str, Translation] = {}
        self._lock = threading.Lock()

    def add(self, translation: Translation) -> Translation:
        with self._lock:
            self._store[translation.id] = translation
        return translation

    def get_by_id(self, translation_id: str) -> Optional[Translation]:
        return self._store.get(translation_id)

    def get_all(self, limit: int = 50) -> list[Translation]:
        items = list(self._store.values())
        items.sort(key=lambda t: t.created_at, reverse=True)
        return items[:limit]

    def delete(self, translation_id: str) -> bool:
        with self._lock:
            if translation_id in self._store:
                del self._store[translation_id]
                return True
        return False

    def clear(self) -> None:
        with self._lock:
            self._store.clear()
