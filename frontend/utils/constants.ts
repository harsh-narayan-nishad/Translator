import type { Language } from "@/types/translation";

/**
 * Base URL of the existing Flask backend. Override via
 * NEXT_PUBLIC_API_BASE_URL in .env.local for non-default setups — no
 * value is required for local development (defaults to localhost:5000).
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  "http://localhost:5000";

export const DEFAULT_SOURCE_LANGUAGE = "auto";
export const DEFAULT_TARGET_LANGUAGE = "en";

/**
 * Fallback language list, used only if GET /languages hasn't resolved yet
 * (e.g. first paint) or the backend is briefly unreachable. Mirrors
 * backend/utils/language_codes.py so the dropdown never appears empty.
 */
export const FALLBACK_LANGUAGES: Language[] = [
  { code: "auto", name: "Auto Detect" },
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "zh", name: "Chinese" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "ar", name: "Arabic" },
  { code: "bn", name: "Bengali" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "ur", name: "Urdu" },
  { code: "tr", name: "Turkish" },
  { code: "nl", name: "Dutch" },
  { code: "pl", name: "Polish" },
  { code: "vi", name: "Vietnamese" },
];

/** Popup sizing used for edge-avoidance math. Kept in sync with CSS. */
export const POPUP_WIDTH = 340;
export const POPUP_EST_HEIGHT = 280;
export const VIEWPORT_MARGIN = 12;
export const SELECTION_OFFSET = 10;
