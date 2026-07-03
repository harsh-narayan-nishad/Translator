"use client";

import { useState } from "react";
import { CopyIcon, CheckIcon } from "@/components/TranslatorPopup/icons";

interface CopyButtonProps {
  text: string;
  label?: string;
}

export function CopyButton({ text, label = "Copy" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API can fail in insecure contexts — fail silently,
      // this is a non-critical convenience action.
    }
  };

  return (
    <button type="button" onClick={handleCopy} className="tp-action-btn" aria-live="polite">
      {copied ? <CheckIcon /> : <CopyIcon />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
