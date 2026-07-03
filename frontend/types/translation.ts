/**
 * Domain types shared across the app.
 * Mirrors the shape of the existing Flask backend's request/response
 * bodies exactly — see backend/schemas/translate_schema.py and
 * backend/routes/translate_routes.py.
 */

export type LanguageCode = string;

export interface Language {
  code: LanguageCode;
  name: string;
}

/** Body sent to POST /translate */
export interface TranslateRequest {
  text: string;
  source_language: LanguageCode;
  target_language: LanguageCode;
}

/** Body returned by POST /translate */
export interface TranslateResponse {
  translated_text: string;
  detected_language: LanguageCode | null;
}

/** Body returned by GET /languages */
export interface LanguagesResponse {
  languages: Record<LanguageCode, string>;
}

export type TranslationStatus = "idle" | "loading" | "success" | "error";

export type TranslationErrorKind = "network" | "translation" | "validation";

export interface TranslationErrorState {
  kind: TranslationErrorKind;
  message: string;
}

export interface PopupPosition {
  top: number;
  left: number;
}

export interface SelectionInfo {
  text: string;
  rect: DOMRect;
}
