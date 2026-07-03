"""Tests for POST /translate, GET /languages, GET /history.

The actual Argos Translate engine requires downloading a language model on
first use (needs internet once). To keep these tests fast, offline, and
deterministic, the engine call itself is monkeypatched — everything else
(validation, routing, repository storage) is exercised for real.
"""
from __future__ import annotations
from services.translation_service import TranslationService


def test_translate_missing_text_returns_400(client):
    response = client.post("/translate", json={"target_language": "hi"})
    assert response.status_code == 400
    assert "error" in response.get_json()


def test_translate_missing_target_language_returns_400(client):
    response = client.post("/translate", json={"text": "Hello"})
    assert response.status_code == 400


def test_translate_unsupported_language_returns_400(client):
    response = client.post(
        "/translate",
        json={"text": "Hello", "target_language": "xx"},
    )
    assert response.status_code == 400


def test_translate_same_source_and_target_returns_400(client):
    response = client.post(
        "/translate",
        json={"text": "Hello", "source_language": "en", "target_language": "en"},
    )
    assert response.status_code == 400


def test_translate_success(client, monkeypatch):
    monkeypatch.setattr(
        TranslationService,
        "_run_translation",
        staticmethod(lambda text, from_code, to_code: f"[{to_code}] {text}"),
    )
    monkeypatch.setattr(
        "services.translation_service._detect_language",
        lambda text: "en",
    )

    response = client.post(
        "/translate",
        json={"text": "Hello world", "source_language": "auto", "target_language": "hi"},
    )
    assert response.status_code == 200

    data = response.get_json()
    assert data["translated_text"] == "[hi] Hello world"
    assert data["detected_language"] == "en"


def test_get_supported_languages(client):
    response = client.get("/languages")
    assert response.status_code == 200
    data = response.get_json()
    assert "en" in data["languages"]
    assert "hi" in data["languages"]


def test_history_starts_empty(client):
    response = client.get("/history")
    assert response.status_code == 200
    assert response.get_json()["history"] == []
