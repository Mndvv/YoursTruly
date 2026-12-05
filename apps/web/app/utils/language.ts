// Display names for ISO language codes used by the catalog.
const FALLBACK: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  ja: "Japanese",
  ko: "Korean",
  de: "German",
  it: "Italian",
  pt: "Portuguese",
  zh: "Chinese",
  ar: "Arabic",
  hi: "Hindi",
  ru: "Russian",
};

export function languageName(code: string): string {
  const key = code.toLowerCase();
  if (FALLBACK[key]) return FALLBACK[key];
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(key) ?? key.toUpperCase();
  } catch {
    return key.toUpperCase();
  }
}
