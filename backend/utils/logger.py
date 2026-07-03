"""Application-wide logging setup."""
from __future__ import annotations
import logging
import sys


def setup_logger(name: str = "translator_app", level: str = "INFO") -> logging.Logger:
    """Create (or return an existing) configured logger.

    Safe to call multiple times — handlers are only attached once per
    logger name, preventing duplicate log lines.
    """
    logger = logging.getLogger(name)
    if logger.handlers:
        return logger

    logger.setLevel(getattr(logging, level.upper(), logging.INFO))

    handler = logging.StreamHandler(sys.stdout)
    formatter = logging.Formatter(
        "[%(asctime)s] %(levelname)s in %(module)s: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )
    handler.setFormatter(formatter)
    logger.addHandler(handler)
    logger.propagate = False
    return logger
