"""
Placeholder database-backed implementation of BaseRepository.

This class is NOT used during local development. It exists purely as a
template so a production database (MongoDB, PostgreSQL, or MySQL) can be
plugged in later WITHOUT changing any service or route code. To migrate:

    1. Implement the methods below using a real DB client/ORM.
    2. Set REPOSITORY_TYPE=database    (see config.py)
    3. Set DATABASE_URI=<your connection string>

Everything above this repository (services, routes) depends only on
BaseRepository, so swapping MemoryRepository -> DatabaseRepository is a
one-line change in repositories/__init__.py (get_repository()) — nothing
else in the app needs to know or care which backend is active.

------------------------------------------------------------------------
Example wiring for each database (uncomment / adapt as needed):

--- MongoDB (pymongo) ---
    from pymongo import MongoClient

    def __init__(self, database_uri: str = "") -> None:
        self._client = MongoClient(database_uri)
        self._collection = self._client["translator_db"]["translations"]

    def add(self, translation):
        self._collection.insert_one(translation.to_dict())
        return translation

--- PostgreSQL (SQLAlchemy) ---
    from sqlalchemy import create_engine, text

    def __init__(self, database_uri: str = "") -> None:
        self._engine = create_engine(database_uri)

    def add(self, translation):
        with self._engine.begin() as conn:
            conn.execute(text(
                "INSERT INTO translations (id, source_text, translated_text, "
                "source_language, target_language, detected_language, created_at) "
                "VALUES (:id, :source_text, :translated_text, :source_language, "
                ":target_language, :detected_language, :created_at)"
            ), translation.to_dict())
        return translation

--- MySQL (SQLAlchemy + mysql-connector-python) ---
    from sqlalchemy import create_engine
    # engine = create_engine("mysql+mysqlconnector://user:pass@host/db")
    # Same pattern as PostgreSQL above.
------------------------------------------------------------------------
"""
from __future__ import annotations
from typing import Optional
from repositories.base_repository import BaseRepository
from models.translation import Translation
from exceptions.custom_exceptions import RepositoryNotImplementedError


class DatabaseRepository(BaseRepository):
    """Production repository placeholder — implement before enabling."""

    def __init__(self, database_uri: str = "") -> None:
        self._database_uri = database_uri
        # TODO(production): initialize the real DB client/engine here,
        # e.g. self._client = MongoClient(database_uri)

    def add(self, translation: Translation) -> Translation:
        # TODO(production): INSERT the record into the real database.
        raise RepositoryNotImplementedError(
            "DatabaseRepository.add() is not implemented. Configure a real "
            "database connection (see the docstring in this file) before "
            "setting REPOSITORY_TYPE=database."
        )

    def get_by_id(self, translation_id: str) -> Optional[Translation]:
        raise RepositoryNotImplementedError(
            "DatabaseRepository.get_by_id() is not implemented."
        )

    def get_all(self, limit: int = 50) -> list[Translation]:
        raise RepositoryNotImplementedError(
            "DatabaseRepository.get_all() is not implemented."
        )

    def delete(self, translation_id: str) -> bool:
        raise RepositoryNotImplementedError(
            "DatabaseRepository.delete() is not implemented."
        )

    def clear(self) -> None:
        raise RepositoryNotImplementedError(
            "DatabaseRepository.clear() is not implemented."
        )
