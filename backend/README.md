# Translator API — Backend

A production-ready Flask backend for a translation app. Runs **entirely
locally with zero credentials, zero API keys, and zero database setup**.

- Translation engine: **Argos Translate** (offline, open-source)
- Language auto-detection: **langdetect** (offline, open-source)
- Storage: in-memory (Repository Pattern — swappable for a real DB later)

---

## 1. Project Structure

```
backend/
├── app.py                     # App factory + entry point (python app.py)
├── config.py                  # Environment-based config classes
├── requirements.txt
├── README.md
├── API_TESTING.md             # curl / Postman guide for every endpoint
│
├── routes/                    # Flask Blueprints (HTTP layer only)
│   ├── health_routes.py       # GET /health
│   └── translate_routes.py    # POST /translate, GET /languages, /history
│
├── services/                  # Business logic layer
│   └── translation_service.py # Wraps Argos Translate + langdetect
│
├── repositories/              # Repository Pattern (storage abstraction)
│   ├── base_repository.py     # Abstract interface
│   ├── memory_repository.py   # Active implementation (in-memory)
│   └── database_repository.py # Placeholder for MongoDB/Postgres/MySQL
│
├── models/
│   └── translation.py         # Translation dataclass (domain model)
│
├── schemas/
│   └── translate_schema.py    # Request validation for /translate
│
├── utils/
│   ├── logger.py               # Centralized logging setup
│   └── language_codes.py       # Supported language list
│
├── middleware/
│   ├── error_handler.py        # Maps exceptions -> JSON error responses
│   └── cors_middleware.py      # CORS config (for the Next.js frontend)
│
├── exceptions/
│   └── custom_exceptions.py    # ValidationError, TranslationError, etc.
│
└── tests/
    ├── conftest.py
    ├── test_health.py
    └── test_translate.py
```

---

## 2. No Credentials Required

This project deliberately needs **none** of the following to run locally:

- ❌ No MongoDB / PostgreSQL / MySQL connection string
- ❌ No API keys (Google, Azure, AWS, OpenAI, etc.)
- ❌ No cloud credentials
- ❌ No `.env` file

Translation runs offline via **Argos Translate**, a free open-source
engine — not Google/Azure/AWS/OpenAI. Data is stored in plain Python
objects in memory and disappears on restart. That's expected and fine for
development.

---

## 3. Installation

### Step 1 — Create a virtual environment

**Windows**
```
python -m venv venv
venv\Scripts\activate
```

**Mac / Linux**
```
python -m venv venv
source venv/bin/activate
```

### Step 2 — Install dependencies

```
pip install -r requirements.txt
```

### Step 3 — Run the server

```
python app.py
```

The API will be available at **http://localhost:5000**.

> **Note on first translation request:** Argos Translate downloads the
> specific language-pair model the first time it's needed (a few MB, one
> internet connection required at that moment). After that, the model is
> cached locally and every future translation for that language pair runs
> fully offline. If you want everything available offline from the start,
> you can pre-download packages — see `services/translation_service.py`
> for the exact `argostranslate.package` calls used.

---

## 4. API Endpoints

| Method | Endpoint      | Description                              |
|--------|---------------|-------------------------------------------|
| GET    | `/health`     | Health check                             |
| POST   | `/translate`  | Translate text                           |
| GET    | `/languages`  | List supported language codes            |
| GET    | `/history`    | Last 50 translations (in-memory)         |

### POST /translate

Request:
```json
{
  "text": "Hello, how are you?",
  "source_language": "auto",
  "target_language": "hi"
}
```

Response:
```json
{
  "translated_text": "नमस्ते, आप कैसे हैं?",
  "detected_language": "en"
}
```

See **API_TESTING.md** for full curl / Postman instructions for every
endpoint, including error cases.

---

## 5. Running Tests

```
pytest
```

Tests cover request validation, routing, and repository behavior. The
Argos Translate engine call itself is mocked in tests so the test suite
runs fast and fully offline (no model downloads needed to run `pytest`).

---

## 6. Architecture Notes

- **Repository Pattern**: `services/translation_service.py` depends only
  on `repositories/base_repository.py` (an abstract interface), never on
  `MemoryRepository` directly. This is standard Dependency Inversion.
- **Service Layer**: routes never call Argos Translate directly — they go
  through `TranslationService`, keeping HTTP concerns (routes) separate
  from business logic (services).
- **Blueprints**: `health_routes.py` and `translate_routes.py` are
  registered onto the app in `app.py`'s `create_app()` factory.
- **Centralized errors**: every failure raises a typed exception from
  `exceptions/custom_exceptions.py`; `middleware/error_handler.py` turns
  each one into a consistent JSON response with the right status code.

---

## 7. Future Migration: Switching to a Real Database

The app currently uses `MemoryRepository`. To move to MongoDB, PostgreSQL,
or MySQL in production, **no service or route code changes are needed**:

1. Open `repositories/database_repository.py`. It already has the class
   skeleton (`DatabaseRepository`) and commented-out example wiring for
   MongoDB (pymongo), PostgreSQL (SQLAlchemy), and MySQL (SQLAlchemy +
   mysql-connector-python) at the top of the file.

2. Implement the five methods (`add`, `get_by_id`, `get_all`, `delete`,
   `clear`) using your chosen DB client/ORM, using the commented examples
   as a starting point.

3. Add your DB driver to `requirements.txt`, e.g.:
   - MongoDB: `pymongo`
   - PostgreSQL: `SQLAlchemy` + `psycopg2-binary`
   - MySQL: `SQLAlchemy` + `mysql-connector-python`

4. Set two environment variables when deploying:
   ```
   REPOSITORY_TYPE=database
   DATABASE_URI=<your connection string>
   ```

5. That's it. `repositories/__init__.py`'s `get_repository()` factory
   reads `REPOSITORY_TYPE` from config and automatically returns a
   `DatabaseRepository` instead of `MemoryRepository` — the service layer
   and every route keep working unchanged, because they only ever talk to
   the `BaseRepository` interface.

No credentials or database are required for local development — this
migration path only matters when you're ready to deploy.
