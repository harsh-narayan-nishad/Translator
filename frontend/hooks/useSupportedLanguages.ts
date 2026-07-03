"use client";

import { useEffect, useState } from "react";
import type { Language } from "@/types/translation";
import { fetchSupportedLanguages } from "@/services/translatorApi";
import { FALLBACK_LANGUAGES } from "@/utils/constants";

/**
 * Loads the supported language list from GET /languages. Starts with the
 * local FALLBACK_LANGUAGES so the dropdown is never empty on first paint,
 * then swaps in the backend's live list once it resolves.
 */
export function useSupportedLanguages() {
  const [languages, setLanguages] = useState<Language[]>(FALLBACK_LANGUAGES);

  useEffect(() => {
    let cancelled = false;

    fetchSupportedLanguages()
      .then((res) => {
        if (cancelled) return;
        const list: Language[] = Object.entries(res.languages).map(([code, name]) => ({
          code,
          name,
        }));
        setLanguages(list);
      })
      .catch(() => {
        // Backend unreachable — keep the fallback list, fail silently.
        // The translate action itself will surface a connectivity error.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return languages;
}
