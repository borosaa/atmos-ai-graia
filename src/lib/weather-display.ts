export function weatherTheme(weatherId: number, isNight: boolean) {
  if (isNight) return "night";
  if (weatherId >= 200 && weatherId < 300) return "storm";
  if (weatherId >= 500 && weatherId < 600) return "rain";
  if (weatherId >= 600 && weatherId < 700) return "snow";
  if (weatherId === 800) return "clear";
  return "clouds";
}

export function countryName(code: string) {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}
