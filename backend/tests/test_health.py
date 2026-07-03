"""Tests for GET /health."""
from __future__ import annotations


def test_health_check_returns_ok(client):
    response = client.get("/health")
    assert response.status_code == 200

    data = response.get_json()
    assert data["status"] == "ok"
    assert data["service"] == "translator-api"
    assert "timestamp" in data
