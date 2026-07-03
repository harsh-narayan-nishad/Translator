"""
Repositories package.

Exposes get_repository(), the single factory function that decides which
concrete BaseRepository implementation is active. This is the ONLY place
that needs to change to migrate from in-memory storage to a real database
in production.
"""
from __future__ import annotations
from repositories.base_repository import BaseRepository
from repositories.memory_repository import MemoryRepository
from repositories.database_repository import DatabaseRepository

_repository_instance: BaseRepository | None = None


def get_repository(repository_type: str = "memory", database_uri: str = "") -> BaseRepository:
    """Return the (singleton) repository instance for the app.

    repository_type: "memory" (default) or "database".
    database_uri: only used when repository_type == "database".
    """
    global _repository_instance
    if _repository_instance is not None:
        return _repository_instance

    if repository_type == "database":
        _repository_instance = DatabaseRepository(database_uri=database_uri)
    else:
        _repository_instance = MemoryRepository()

    return _repository_instance


def reset_repository() -> None:
    """Reset the singleton — primarily useful for tests."""
    global _repository_instance
    _repository_instance = None
