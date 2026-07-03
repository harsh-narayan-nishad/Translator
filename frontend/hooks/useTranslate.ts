"use client";

import { useCallback, useRef, useState } from "react";
import type {
  LanguageCode,
  TranslateResponse,
  TranslationErrorState,
  TranslationStatus,
} from "@/types/translation";
import {
  translateText,
  ApiUnreachableError,
  TranslationFailedError,
} from "@/services/translatorApi";
import { DEFAULT_SOURCE_LANGUAGE, DEFAULT_TARGET_LANGUAGE } from "@/utils/constants";

interface UseTranslateResult {
  status: TranslationStatus;
  result: TranslateResponse | null;
  error: TranslationErrorState | null;
  sourceLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  originalText: string;
  translate: (text: string, target?: LanguageCode) => Promise<void>;
  retry: () => void;
  swapLanguages: () => void;
  changeTargetLanguage: (code: LanguageCode) => void;
  reset: () => void;
}

/**
 * Owns all state and side effects for a single translation "session":
 * the text being translated, the language pair, the request lifecycle
 * (idle/loading/success/error), and the actions the popup exposes
 * (retry, swap languages, change target language).
 *
 * Kept separate from any component — this is where the business logic
 * lives, per the "no inline business logic in components" requirement.
 */
export function useTranslate(): UseTranslateResult {
  const [status, setStatus] = useState<TranslationStatus>("idle");
  const [result, setResult] = useState<TranslateResponse | null>(null);
  const [error, setError] = useState<TranslationErrorState | null>(null);
  const [sourceLanguage, setSourceLanguage] = useState<LanguageCode>(DEFAULT_SOURCE_LANGUAGE);
  const [targetLanguage, setTargetLanguage] = useState<LanguageCode>(DEFAULT_TARGET_LANGUAGE);
  const [originalText, setOriginalText] = useState("");

  // Guards against a stale response overwriting a newer request's result
  // (e.g. user selects new text before the previous request resolves).
  const requestId = useRef(0);

  const runTranslation = useCallback(
    async (text: string, source: LanguageCode, target: LanguageCode) => {
      const thisRequestId = ++requestId.current;
      setStatus("loading");
      setError(null);

      try {
        const response = await translateText({
          text,
          source_language: source,
          target_language: target,
        });
        if (requestId.current !== thisRequestId) return; // stale, ignore

        setResult(response);
        setStatus("success");
      } catch (err) {
        if (requestId.current !== thisRequestId) return; // stale, ignore

        if (err instanceof ApiUnreachableError) {
          setError({ kind: "network", message: "Unable to connect to translator." });
        } else if (err instanceof TranslationFailedError) {
          setError({ kind: "translation", message: err.message || "Translation failed." });
        } else {
          setError({ kind: "translation", message: "Translation failed." });
        }
        setStatus("error");
      }
    },
    []
  );

  const translate = useCallback(
    async (text: string, target: LanguageCode = DEFAULT_TARGET_LANGUAGE) => {
      setOriginalText(text);
      setSourceLanguage(DEFAULT_SOURCE_LANGUAGE);
      setTargetLanguage(target);
      setResult(null);
      await runTranslation(text, DEFAULT_SOURCE_LANGUAGE, target);
    },
    [runTranslation]
  );

  const retry = useCallback(() => {
    if (!originalText) return;
    void runTranslation(originalText, sourceLanguage, targetLanguage);
  }, [originalText, sourceLanguage, targetLanguage, runTranslation]);

  const swapLanguages = useCallback(() => {
    if (!result) return;
    // The "effective" source is whatever was actually detected/used.
    const effectiveSource = result.detected_language ?? sourceLanguage;
    const newSource = targetLanguage;
    const newTarget = effectiveSource;

    setSourceLanguage(newSource);
    setTargetLanguage(newTarget);
    // Swapping translates the *translated* text back, matching user intent
    // of "flip direction" rather than re-translating the original text.
    const textToTranslate = result.translated_text;
    setOriginalText(textToTranslate);
    void runTranslation(textToTranslate, newSource, newTarget);
  }, [result, sourceLanguage, targetLanguage, runTranslation]);

  const changeTargetLanguage = useCallback(
    (code: LanguageCode) => {
      setTargetLanguage(code);
      if (!originalText) return;
      void runTranslation(originalText, sourceLanguage, code);
    },
    [originalText, sourceLanguage, runTranslation]
  );

  const reset = useCallback(() => {
    requestId.current += 1; // invalidate any in-flight request
    setStatus("idle");
    setResult(null);
    setError(null);
    setOriginalText("");
    setSourceLanguage(DEFAULT_SOURCE_LANGUAGE);
    setTargetLanguage(DEFAULT_TARGET_LANGUAGE);
  }, []);

  return {
    status,
    result,
    error,
    sourceLanguage,
    targetLanguage,
    originalText,
    translate,
    retry,
    swapLanguages,
    changeTargetLanguage,
    reset,
  };
}
