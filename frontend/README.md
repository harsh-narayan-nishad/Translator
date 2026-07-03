# Translator Frontend — Next.js 15

A selection-triggered translation UI: drag-select any text on the page and
a floating popup translates it in place, talking to the existing Flask
backend from Phase 1. No auth, no database, no new API — it only ever
calls the backend's existing `/translate` and `/languages` endpoints.

This README is written to double as interview prep: it explains not just
*what* each piece does, but *why* it's structured this way, so you can
walk through the reasoning out loud.

---

## 1. Quick Start

```bash
cd frontend
npm install
npm run dev
```

Runs at **http://localhost:3000**. Make sure the Flask backend is running
at `http://localhost:5000` first (see `../backend/README.md`) — no env
vars are required; `NEXT_PUBLIC_API_BASE_URL` defaults to that URL.

Open the page, drag-select any sentence in the demo article, and the
popup should appear.

---

## 2. Folder Structure

```
frontend/
├── app/
│   ├── layout.tsx          # Root layout — mounts <SelectionWatcher /> once, globally
│   ├── page.tsx             # Demo page with selectable content
│   └── globals.css          # Tailwind + hand-authored popup styles (glass/motion)
│
├── components/
│   ├── DemoArticle.tsx       # Sample content to select text from
│   ├── SelectionWatcher.tsx  # Orchestrator: selection → popup lifecycle
│   └── TranslatorPopup/
│       ├── TranslatorPopup.tsx   # Composes header/body/actions, owns positioning+animation
│       ├── TranslationFlow.tsx   # Original → arrow → translated (the "signature" visual)
│       ├── PopupActions.tsx      # Copy / Swap / Retry / Target language / Close
│       ├── LanguageDropdown.tsx  # Reusable <select> for language codes
│       ├── CopyButton.tsx        # Reusable copy-to-clipboard button w/ feedback
│       ├── LoadingState.tsx      # Spinner + "Translating…"
│       ├── ErrorState.tsx        # Network vs translation error messaging
│       └── icons.tsx             # Shared inline SVG icons (no icon library dependency)
│
├── hooks/
│   ├── useTextSelection.ts     # Listens for mouseup, extracts selected text + rect
│   ├── useTranslate.ts         # Translation state machine (translate/retry/swap/changeTarget)
│   ├── useSupportedLanguages.ts# Loads GET /languages, falls back to a local list
│   ├── useClickOutside.ts      # Generic dismiss-on-outside-click
│   └── useEscapeKey.ts         # Generic dismiss-on-Escape
│
├── services/
│   └── translatorApi.ts        # The ONLY module that calls fetch() — typed API client
│
├── types/
│   └── translation.ts          # Shared TS types, mirroring the backend's JSON shapes
│
└── utils/
    ├── constants.ts             # API base URL, default languages, popup sizing constants
    ├── positioning.ts           # Edge-avoidance math for popup placement
    └── language.ts              # Language code → display name lookup
```

---

## 3. Architecture Decisions (and why)

### Why a `SelectionWatcher` orchestrator instead of selection logic in `page.tsx`?
Selection detection is a page-wide concern, not something tied to any one
route's content. `SelectionWatcher` is mounted once in `app/layout.tsx`,
so the feature works on *every* route in the app, not just the demo page
— matching the brief's "works on any webpage" requirement as far as
Next.js routing allows. `page.tsx` stays a plain content page with zero
awareness that a translator exists.

### Why does `TranslatorPopup` remount (`key={version}`) instead of updating in place?
The brief requires: *"User selects another text → previous popup should
disappear and a new popup should appear."* Rather than writing manual
reset logic for every piece of state (text, language pair, request
status, animation state), the popup component is given a fresh React
`key` per selection. React tears down the old instance and mounts a
clean one — this guarantees there's no way for stale state to leak
between selections, which is a common bug class in "reuse the same
popup" implementations.

### Why is `services/translatorApi.ts` the *only* place calling `fetch`?
Two reasons: (1) it's the single seam to swap out (e.g. adding retries,
auth headers, or a different backend URL scheme) later without touching
components; (2) it's what lets `ApiUnreachableError` vs
`TranslationFailedError` be modeled as real types instead of string
matching, so the UI layer (`useTranslate`) can cleanly decide which
message to show — "Unable to connect to translator." for network/CORS
failures, "Translation failed." for backend-returned errors.

### Why a `useTranslate` hook instead of state in the component?
This is the "no inline business logic in components" requirement made
concrete. `TranslatorPopup.tsx` only decides *what to render* for a given
`status` — `useTranslate` decides *what happens* (request lifecycle,
stale-response guarding via a `requestId` ref, what "swap" or "change
target" actually do). You could unit test `useTranslate` completely
independent of any rendered UI.

### Why guard against stale responses with a `requestId` ref?
If a user selects new text before a previous `/translate` request
resolves, that in-flight promise's response would otherwise race and
possibly overwrite fresher state. Bumping and checking `requestId` on
each request means a late-arriving response for an outdated request is
silently dropped instead of clobbering the UI.

### Why hand-authored CSS for the popup instead of pure Tailwind utilities?
Tailwind is used throughout for layout and the demo page. The popup's
glassmorphism (`backdrop-filter`, layered shadows), the gradient-stroked
SVG arrow, and the mount/close transition timing are easier to express
precisely and keep in one place as plain CSS with a few custom
properties (`--tp-accent-from`, `--tp-surface`, etc.) than as a long
chain of Tailwind utilities and arbitrary values. It's a deliberate,
common real-world split: Tailwind for structure, targeted CSS for one
detailed component.

### Why compute popup position in `utils/positioning.ts` instead of a positioning library?
The placement rule is simple enough to state exactly ("prefer below the
selection, flip above if it won't fit, clamp horizontally to the
viewport") and doing it by hand avoids a dependency for ~30 lines of
math. It's also easy to explain and reason about in an interview vs. a
black-box library call.

### Why does "Swap Languages" re-translate the *translated* text, not re-run the original?
Swapping is meant to flip translation direction. If it just swapped the
language labels without re-translating, the popup would show translated
text next to the wrong "original" label. Instead, `useTranslate.swapLanguages()`
treats the current translation output as the new input and translates it
back through the swapped language pair — which is what "swap" means from
a user's perspective (go the other direction), not just relabeling.

---

## 4. State Machine (`useTranslate`)

```
        translate(text)
              │
              ▼
        ┌───────────┐   success   ┌───────────┐
 idle ─►│  loading   │────────────►│  success  │
        └───────────┘              └───────────┘
              │                          │  swap / changeTarget / retry
              │ failure                  │  (re-enters loading)
              ▼                          │
        ┌───────────┐                    │
        │   error    │◄───────────────────┘ (on failure)
        └───────────┘
              │ retry
              └──────────► loading
```

`ApiUnreachableError` → `{ kind: "network", message: "Unable to connect to translator." }`
`TranslationFailedError` → `{ kind: "translation", message: "Translation failed." }` (or backend's `error` field, if present)

---

## 5. Accessibility & Robustness Notes

- `role="dialog"` + `aria-label` on the popup; `role="alert"` on error state.
- Focus-visible outlines on every interactive element (see `globals.css`).
- `prefers-reduced-motion: reduce` disables the popup's scale/fade
  transition and the arrow's float animation.
- Selections *inside* the popup (e.g. manually selecting the translated
  text) are excluded from re-triggering a new popup — handled by passing
  the popup's own ref into `useTextSelection` as an "ignore" boundary.
- Clipboard writes are wrapped in try/catch since `navigator.clipboard`
  can throw in insecure (non-HTTPS, non-localhost) contexts — copy
  failures degrade silently rather than crashing the popup.

---

## 6. What Would Change for Production

- **Env var**: set `NEXT_PUBLIC_API_BASE_URL` to the deployed backend's
  URL (still no credentials — the backend itself handles that migration,
  see `../backend/README.md` §7).
- **Debounce/observe reflow**: `computePopupPosition` runs once per
  selection using an estimated height constant; a production version
  could use a `ResizeObserver` on the panel to re-clamp position if
  content height varies a lot (e.g. very long selections).
- **True cross-site "works on any webpage"**: this Next.js app provides
  the feature on its own routes. Making it work on arbitrary third-party
  websites would mean shipping `SelectionWatcher` + `TranslatorPopup` as
  a browser extension content script instead — the hooks/services/types
  here are already framework-agnostic enough to reuse in that context
  with a different rendering shell.
