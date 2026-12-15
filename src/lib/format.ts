import type { Language } from "./atmos";

export function formatForecastDate(
  date: string,
  options?: Intl.DateTimeFormatOptions,
  language: Language = "en",
) {
  return new Intl.DateTimeFormat(
    language,
    options ?? { weekday: "long", month: "long", day: "numeric" },
  ).format(new Date(`${date}T12:00:00Z`));
}

export function formatFetchedAt(value: string, language: Language = "en") {
  return new Intl.DateTimeFormat(language, { hour: "2-digit", minute: "2-digit" }).format(
    new Date(value),
  );
}

export function windDirection(degrees: number | null, language: Language = "en") {
  if (degrees === null) return language === "hr" ? "Nije prijavljeno" : "Not reported";
  const directions =
    language === "hr"
      ? ["S", "SI", "I", "JI", "J", "JZ", "Z", "SZ"]
      : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return directions[Math.round(degrees / 45) % 8] ?? (language === "hr" ? "S" : "N");
}
