import type {
  LanguagesResponse,
  TranslateRequest,
  TranslateResponse,
} from "@/types/translation";
import { API_BASE_URL } from "@/utils/constants";

/**
 * Thin, typed wrapper around the existing Flask backend's REST API.
 * This is the ONLY module in the app that knows about fetch/URLs — every
 * component and hook goes through here, never calls fetch() directly.
 * No auth, no credentials: matches the backend exactly as-is.
 */

export class ApiUnreachableError extends Error {
  constructor(message = "Unable to connect to translator.") {
    super(message);
    this.name = "ApiUnreachableError";
  }
}

export class TranslationFailedError extends Error {
  constructor(message = "Translation failed.") {
    super(message);
    this.name = "TranslationFailedError";
  }
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    // fetch() throws (TypeError) on network failure / CORS / server down.
    throw new ApiUnreachableError();
  }

  if (!response.ok) {
    const message = await safeErrorMessage(response);
    throw new TranslationFailedError(message);
  }

  return (await response.json()) as T;
}

async function getJson<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { method: "GET" });
  } catch {
    throw new ApiUnreachableError();
  }

  if (!response.ok) {
    throw new TranslationFailedError();
  }

  return (await response.json()) as T;
}

async function safeErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error ?? "Translation failed.";
  } catch {
    return "Translation failed.";
  }
}

/** POST /translate — matches backend/routes/translate_routes.py exactly. */
export function translateText(payload: TranslateRequest): Promise<TranslateResponse> {
  return postJson<TranslateResponse>("/translate", payload);
}

/** GET /languages */
export function fetchSupportedLanguages(): Promise<LanguagesResponse> {
  return getJson<LanguagesResponse>("/languages");
}

/** GET /health — used for an optional connectivity check. */
export function checkHealth(): Promise<{ status: string }> {
  return getJson<{ status: string }>("/health");
}
