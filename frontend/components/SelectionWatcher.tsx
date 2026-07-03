"use client";

import { useEffect, useRef, useState } from "react";
import { useTextSelection } from "@/hooks/useTextSelection";
import { useSupportedLanguages } from "@/hooks/useSupportedLanguages";
import { TranslatorPopup } from "@/components/TranslatorPopup/TranslatorPopup";

/**
 * Mount this once near the root of the app (see app/layout.tsx). It has
 * no visual footprint of its own — it just watches for text selections
 * anywhere on the page and renders a <TranslatorPopup> near whatever was
 * selected.
 *
 * A fresh `key` is used per selection so that selecting new text always
 * tears down the previous popup's state and starts clean, satisfying
 * "previous popup should disappear and a new popup should appear."
 */
export function SelectionWatcher() {
  const panelRef = useRef<HTMLDivElement>(null);
  const [dismissed, setDismissed] = useState(false);
  const languages = useSupportedLanguages();
  const { selection, version, clearSelection } = useTextSelection(panelRef);

  // Each new selection is a fresh event — it should always get its own
  // popup, even if the previous one was dismissed.
  useEffect(() => {
    setDismissed(false);
  }, [version]);

  if (!selection) return null;

  // A new selection arrived after the popup was dismissed for the
  // previous one — `dismissed` only applies to the current `version`.
  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    clearSelection();
  };

  return (
    <TranslatorPopup
      key={version}
      selection={selection}
      languages={languages}
      panelRef={panelRef}
      onDismiss={handleDismiss}
    />
  );
}
