"""CORS configuration — allows the Next.js frontend (different origin/port)
to call this API from the browser without extra setup."""
from __future__ import annotations
from flask import Flask
from flask_cors import CORS


def configure_cors(app: Flask, origins: str = "*") -> None:
    CORS(app, resources={r"/*": {"origins": origins}}, supports_credentials=False)
