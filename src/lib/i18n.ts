export const locales = ["pt", "en"] as const;
export type Locale = (typeof locales)[number];
export type L10n = { pt: string; en: string };

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}
/** Pick the string for the current locale. */
export function tr(locale: Locale, pt: string, en: string) {
  return locale === "pt" ? pt : en;
}
export function pick(locale: Locale, v: L10n) {
  return v[locale];
}
