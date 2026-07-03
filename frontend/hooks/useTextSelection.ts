"use client";

import { useEffect, useState, type RefObject } from "react";
import type { SelectionInfo } from "@/types/translation";

/**
 * Watches for text selections made by dragging the mouse anywhere in the
 * document, and reports the selected text + its bounding rect once the
 * mouse is released. Ignores empty selections and whitespace-only
 * selections. Ignores selections that occur inside `excludeRef` (so
 * selecting text *inside the popup itself*, e.g. to copy it manually,
 * doesn't trigger a brand-new popup).
 */
export function useTextSelection(excludeRef: RefObject<HTMLElement | null>) {
  const [selection, setSelection] = useState<SelectionInfo | null>(null);
  // Bumped every time a *new* selection is captured, so consumers can key
  // a remount off it — reliably treating "select the same text twice" as
  // two distinct events, not a no-op.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    function handleMouseUp(event: MouseEvent) {
      const target = event.target as Node | null;
      if (excludeRef.current && target && excludeRef.current.contains(target)) {
        // Selection happened inside the popup — don't retrigger.
        return;
      }

      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        return;
      }

      const text = sel.toString();
      if (!text || !text.trim()) {
        return; // Ignore empty / whitespace-only selections.
      }

      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        return;
      }

      setVersion((v) => v + 1);
      setSelection({ text: text.trim(), rect });
    }

    document.addEventListener("mouseup", handleMouseUp);
    return () => document.removeEventListener("mouseup", handleMouseUp);
  }, [excludeRef]);

  const clearSelection = () => {
    setSelection(null);
    window.getSelection()?.removeAllRanges();
  };

  return { selection, clearSelection, version };
}
