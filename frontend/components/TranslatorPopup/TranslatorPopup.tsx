"use client";

import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from "react";
import type { Language, PopupPosition, SelectionInfo } from "@/types/translation";
import { useTranslate } from "@/hooks/useTranslate";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { computePopupPosition } from "@/utils/positioning";
import { getLanguageName } from "@/utils/language";
import { DEFAULT_TARGET_LANGUAGE } from "@/utils/constants";
import { LoadingState } from "@/components/TranslatorPopup/LoadingState";
import { ErrorState } from "@/components/TranslatorPopup/ErrorState";
import { TranslationFlow } from "@/components/TranslatorPopup/TranslationFlow";
import { PopupActions } from "@/components/TranslatorPopup/PopupActions";
import { CloseIcon } from "@/components/TranslatorPopup/icons";

const CLOSE_ANIMATION_MS = 160;

interface TranslatorPopupProps {
  selection: SelectionInfo;
  languages: Language[];
  /** Called after the close animation finishes — parent unmounts on this. */
  onDismiss: () => void;
  panelRef: RefObject<HTMLDivElement | null>;
}

export function TranslatorPopup({ selection, languages, onDismiss, panelRef }: TranslatorPopupProps) {
  const [position, setPosition] = useState<PopupPosition | null>(null);
  const [mounted, setMounted] = useState(false);
  const [closing, setClosing] = useState(false);
  const translation = useTranslate();

  // Position the popup relative to the selection as soon as we know it.
  useLayoutEffect(() => {
    setPosition(computePopupPosition(selection.rect));
  }, [selection.rect]);

  // Kick off translation for the newly selected text (this component is
  // remounted by its parent whenever the selection changes, via `key`).
  useEffect(() => {
    void translation.translate(selection.text, DEFAULT_TARGET_LANGUAGE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection.text]);

  // Fade/scale in on mount.
  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const requestClose = useCallback(() => {
    setClosing(true);
    window.setTimeout(onDismiss, CLOSE_ANIMATION_MS);
  }, [onDismiss]);

  useEscapeKey(requestClose);
  useClickOutside(panelRef, requestClose);

  if (!position) return null;

  const panelClassName = [
    "tp-panel",
    mounted && !closing ? "tp-panel-visible" : "",
    closing ? "tp-panel-closing" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const sourceLabel =
    translation.status === "success"
      ? getLanguageName(translation.result?.detected_language ?? translation.sourceLanguage, languages)
      : "Auto Detect";
  const targetLabel = getLanguageName(translation.targetLanguage, languages);

  return (
    <div
      ref={panelRef}
      className={panelClassName}
      style={{ top: position.top, left: position.left }}
      role="dialog"
      aria-label="Translation popup"
    >
      <header className="tp-header">
        <span className="tp-badge">
          {sourceLabel} <span className="tp-badge-arrow">→</span> {targetLabel}
        </span>
        <button
          type="button"
          onClick={requestClose}
          className="tp-close-icon"
          aria-label="Close translation popup"
        >
          <CloseIcon />
        </button>
      </header>

      <div className="tp-body">
        {translation.status === "loading" && <LoadingState />}

        {translation.status === "error" && translation.error && (
          <ErrorState error={translation.error} onRetry={translation.retry} />
        )}

        {translation.status === "success" && translation.result && (
          <TranslationFlow
            originalText={translation.originalText}
            translatedText={translation.result.translated_text}
          />
        )}
      </div>

      {translation.status === "success" && translation.result && (
        <PopupActions
          translatedText={translation.result.translated_text}
          languages={languages}
          targetLanguage={translation.targetLanguage}
          onChangeTargetLanguage={translation.changeTargetLanguage}
          onSwap={translation.swapLanguages}
          onRetranslate={translation.retry}
          onClose={requestClose}
        />
      )}
    </div>
  );
}
