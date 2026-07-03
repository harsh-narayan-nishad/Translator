import type { Language, LanguageCode } from "@/types/translation";

export function getLanguageName(code: LanguageCode, languages: Language[]): string {
  return languages.find((l) => l.code === code)?.name ?? code;
}
