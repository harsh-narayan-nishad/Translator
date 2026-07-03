"""Shared pytest fixtures."""
from __future__ import annotations
import pytest

from app import create_app
from repositories import reset_repository


@pytest.fixture()
def app():
    reset_repository()
    application = create_app(env="testing")
    yield application
    reset_repository()


@pytest.fixture()
def client(app):
    return app.test_client()
