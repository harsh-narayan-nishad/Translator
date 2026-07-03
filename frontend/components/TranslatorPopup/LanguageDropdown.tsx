"use client";

import type { Language, LanguageCode } from "@/types/translation";

interface LanguageDropdownProps {
  languages: Language[];
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  /** Excludes "Auto Detect" — used for the target-language selector. */
  excludeAuto?: boolean;
  disabled?: boolean;
}

export function LanguageDropdown({
  languages,
  value,
  onChange,
  excludeAuto = false,
  disabled = false,
}: LanguageDropdownProps) {
  const options = excludeAuto ? languages.filter((l) => l.code !== "auto") : languages;

  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="tp-select"
      aria-label="Target language"
    >
      {options.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.name}
        </option>
      ))}
    </select>
  );
}
