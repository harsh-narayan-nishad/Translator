"""Centralized error handling for the Flask app.

Every AppException subclass (ValidationError, TranslationError, etc.) is
mapped here to a consistent JSON error response, so routes never need to
build error responses by hand.
"""
from __future__ import annotations
from flask import Flask, jsonify
from exceptions.custom_exceptions import AppException
from utils.logger import setup_logger

logger = setup_logger(__name__)


def register_error_handlers(app: Flask) -> None:

    @app.errorhandler(AppException)
    def handle_app_exception(error: AppException):
        logger.error("AppException [%s]: %s", error.status_code, error.message)
        response = jsonify(error.to_dict())
        response.status_code = error.status_code
        return response

    @app.errorhandler(404)
    def handle_not_found(_error):
        return jsonify({"error": "Resource not found."}), 404

    @app.errorhandler(405)
    def handle_method_not_allowed(_error):
        return jsonify({"error": "Method not allowed."}), 405

    @app.errorhandler(400)
    def handle_bad_request(_error):
        return jsonify({"error": "Bad request. Check your JSON body."}), 400

    @app.errorhandler(500)
    def handle_internal_error(error):
        logger.exception("Unhandled exception: %s", error)
        return jsonify({"error": "Internal server error."}), 500
