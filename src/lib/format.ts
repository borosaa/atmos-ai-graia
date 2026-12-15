export function formatForecastDate(date: string, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(
    "en",
    options ?? { weekday: "long", month: "long", day: "numeric" },
  ).format(new Date(`${date}T12:00:00Z`));
}

export function formatFetchedAt(value: string) {
  return new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(value),
  );
}

export function windDirection(degrees: number | null) {
  if (degrees === null) return "Not reported";
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return directions[Math.round(degrees / 45) % 8] ?? "N";
}
