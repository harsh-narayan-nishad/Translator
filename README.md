# Selection Translator — Full-Stack Project

A translator app with two parts:

- **`backend/`** — Flask REST API, translates text using Argos Translate
  (offline, open-source). In-memory storage via the Repository Pattern.
- **`frontend/`** — Next.js 15 app. Select any text on the page and a
  floating glassmorphic popup translates it, calling the backend above.

Both run **entirely locally with zero credentials** — no database URI,
no API keys, no `.env` file required to get started. This is intentional
for development; see §4 below for how each side migrates to real
infrastructure in production, without changing business logic.

---

## 1. Project Structure

```
translator-app/
├── backend/            # Flask API — see backend/README.md
│   ├── app.py
│   ├── config.py
│   ├── requirements.txt
│   ├── README.md
│   ├── API_TESTING.md   # curl / Postman guide for every backend endpoint
│   ├── routes/
│   ├── services/
│   ├── repositories/    # Repository Pattern (Memory now, DB-ready later)
│   ├── models/
│   ├── schemas/
│   ├── utils/
│   ├── middleware/
│   ├── exceptions/
│   └── tests/
│
└── frontend/           # Next.js 15 — see frontend/README.md
    ├── app/
    ├── components/
    ├── hooks/
    ├── services/
    ├── types/
    └── utils/
```

---

## 2. Running Both Together

Two terminals — the backend must be running for the frontend to work.

**Terminal 1 — Backend**
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
Runs at `http://localhost:5000`.

**Terminal 2 — Frontend**
```bash
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:3000`.

Open `http://localhost:3000`, drag-select any text in the demo article,
and the popup should appear and call the backend automatically — no
extra configuration needed. `frontend` talks to `backend` via
`NEXT_PUBLIC_API_BASE_URL`, which already defaults to
`http://localhost:5000`.

---

## 3. Verifying the Backend on Its Own

Before touching the frontend, it's worth confirming the backend works in
isolation — see **`backend/API_TESTING.md`** for a full curl/Postman
walkthrough of every endpoint (`/health`, `/translate`, `/languages`,
`/history`), including the exact error responses to expect for bad
input. This is also useful during an interview or code review to
demonstrate the API contract independent of any UI.

---

## 4. Dev Mode Now → Production Later

Everything below is **not needed to run the project today** — it documents
the intended migration path once you're ready to deploy for real users.

### Backend: swapping in a real database
The backend already uses the **Repository Pattern**
(`backend/repositories/`). `MemoryRepository` is active in dev.
`DatabaseRepository` is a fully-documented placeholder — implementing it
(MongoDB / PostgreSQL / MySQL, with example wiring already commented in
the file) and setting two environment variables in production:
```
REPOSITORY_TYPE=database
DATABASE_URI=<your connection string>
```
is the entire migration. No service or route code changes, because both
only ever depend on the abstract `BaseRepository` interface. Full detail
in `backend/README.md` §7.

### Frontend: pointing at a deployed backend
Set `NEXT_PUBLIC_API_BASE_URL` to the deployed backend's URL. No other
change needed — `frontend/services/translatorApi.ts` is the only module
that knows about the network layer.

### Adding real credentials later
When you do introduce a database or third-party service in production,
keep credentials out of source control (`.env` files, secret managers,
your host's environment variable settings) — the codebase is already
structured so credentials are the *only* thing that changes, not the
business logic itself. That separation is the point of building it this
way from day one, even though nothing needs a credential right now.

---

## 5. Where to Look Next

- `backend/README.md` — backend architecture, endpoints, testing, migration guide
- `backend/API_TESTING.md` — manual curl/Postman testing for every endpoint
- `frontend/README.md` — frontend architecture decisions, state machine, folder-by-folder walkthrough (written to double as interview prep)
