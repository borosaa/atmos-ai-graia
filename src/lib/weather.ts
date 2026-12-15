import type {
  ForecastDay,
  ForecastInterval,
  Language,
  LocationResult,
  OutdoorScore,
  Sensitivity,
  WeatherResponse,
} from "./atmos";

export interface ProviderForecastItem {
  dt: number;
  main: {
    temp: number;
    feels_like: number;
    humidity?: number | undefined;
    pressure?: number | undefined;
  };
  weather: Array<{ id: number; main: string; description: string; icon: string }>;
  wind?: { speed?: number | undefined; deg?: number | undefined } | undefined;
  pop?: number | undefined;
  clouds?: { all?: number | undefined } | undefined;
  rain?: { "3h"?: number | undefined } | undefined;
  snow?: { "3h"?: number | undefined } | undefined;
}

export interface ProviderForecast {
  city: { timezone: number };
  list: ProviderForecastItem[];
}

export function localParts(dt: number, timezoneOffset: number) {
  const shifted = new Date((dt + timezoneOffset) * 1000).toISOString();
  return {
    date: shifted.slice(0, 10),
    time: shifted.slice(11, 16),
    hour: Number(shifted.slice(11, 13)),
  };
}

export function currentLocalDate(timezoneOffset: number, now = Date.now()) {
  return new Date(now + timezoneOffset * 1000).toISOString().slice(0, 10);
}

export function addThreeHours(time: string) {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const total = (hours * 60 + minutes + 180) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function timeWindowMinutes(startTime: string, endTime: string) {
  const [startHours = 0, startMinutes = 0] = startTime.split(":").map(Number);
  const [endHours = 0, endMinutes = 0] = endTime.split(":").map(Number);
  const start = startHours * 60 + startMinutes;
  let end = endHours * 60 + endMinutes;
  if (end <= start) end += 1440;
  return end - start;
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function conditionScore(weatherId: number) {
  if (weatherId >= 200 && weatherId < 300) return 0;
  if (weatherId >= 600 && weatherId < 700) return 48;
  if (weatherId >= 500 && weatherId < 600) return 58;
  if (weatherId >= 700 && weatherId < 800) return 45;
  if (weatherId === 800) return 100;
  if (weatherId === 801 || weatherId === 802) return 88;
  return 70;
}

export function calculateIntervalScore(
  sample: Pick<
    ForecastInterval,
    "feelsLike" | "precipitationProbability" | "windSpeed" | "weatherId"
  >,
  sensitivity: Sensitivity,
) {
  const feels = sample.feelsLike;
  const coldPenalty = sensitivity === "cold" ? 7 : 5;
  const heatPenalty = sensitivity === "hot" ? 6 : 4.5;
  const distance = feels < 20 ? (20 - feels) * coldPenalty : Math.max(0, feels - 24) * heatPenalty;
  const thermal = clamp(100 - distance);
  const precipitation = clamp(100 - (sample.precipitationProbability ?? 50));
  const wind = sample.windSpeed === null ? 60 : clamp(100 - Math.max(0, sample.windSpeed - 8) * 4);
  const condition = conditionScore(sample.weatherId);
  let score = clamp(thermal * 0.4 + precipitation * 0.3 + wind * 0.2 + condition * 0.1);

  // Conservative application-defined limits, not official weather warnings.
  if ((sample.weatherId >= 200 && sample.weatherId < 300) || feels <= -15 || feels >= 40) {
    score = Math.min(score, 20);
  } else if ((sample.windSpeed ?? 0) >= 62 || feels <= -10 || feels >= 38) {
    score = Math.min(score, 25);
  } else if ((sample.windSpeed ?? 0) >= 40) {
    score = Math.min(score, 45);
  }
  return score;
}

function localized(language: Language, english: string, croatian: string) {
  return language === "hr" ? croatian : english;
}

export function scoreCategory(score: number, language: Language = "en") {
  if (score <= 25) return localized(language, "Stay cozy indoors", "Ugodnije je ostati unutra");
  if (score <= 50)
    return localized(
      language,
      "Limited outdoor opportunities",
      "Ograničene mogućnosti za boravak vani",
    );
  if (score <= 75) return localized(language, "Good with preparation", "Dobro uz pripremu");
  if (score <= 90)
    return localized(language, "Great outdoor conditions", "Vrlo dobri uvjeti za boravak vani");
  return localized(language, "Excellent outdoor conditions", "Izvrsni uvjeti za boravak vani");
}

export function calculateOutdoorScore(
  intervals: ForecastInterval[],
  language: Language = "en",
): OutdoorScore {
  const daytime = intervals.filter(
    (interval) => interval.localHour >= 8 && interval.localHour <= 20,
  );
  const used = daytime.length > 0 ? daytime : intervals;
  if (used.length === 0) {
    return {
      score: 0,
      category: scoreCategory(0, language),
      explanation: localized(
        language,
        "No forecast samples are available.",
        "Nema dostupnih uzoraka prognoze.",
      ),
      factors: [],
      bestWindow: null,
      usedTimes: [],
    };
  }
  const score = clamp(used.reduce((sum, interval) => sum + interval.score, 0) / used.length);
  const averagePop =
    used.reduce((sum, interval) => sum + (interval.precipitationProbability ?? 0), 0) / used.length;
  const averageWind =
    used.reduce((sum, interval) => sum + (interval.windSpeed ?? 0), 0) / used.length;
  const averageFeels = used.reduce((sum, interval) => sum + interval.feelsLike, 0) / used.length;
  const best = [...used].sort((a, b) => b.score - a.score)[0];
  const factors =
    language === "hr"
      ? [
          `Prosječna temperatura osjeta: ${Math.round(averageFeels)}°C`,
          `Prosječna vjerojatnost kiše: ${Math.round(averagePop)}%`,
          `Prosječan vjetar: ${Math.round(averageWind)} km/h`,
        ]
      : [
          `${Math.round(averageFeels)}°C average feels-like temperature`,
          `${Math.round(averagePop)}% average rain probability`,
          `${Math.round(averageWind)} km/h average wind`,
        ];
  return {
    score,
    category: scoreCategory(score, language),
    explanation:
      language === "hr"
        ? score >= 76
          ? "Udobni uvjeti stvaraju primamljivo vrijeme za boravak vani. Najbolji dostupni uzorak istaknut je u terminu."
          : score >= 51
            ? "Boravak vani moguć je uz malu pripremu. Važni su odabir termina i odgovarajući sloj odjeće."
            : "Unutarnji planovi djeluju privlačnije za veći dio dostupne prognoze. Kratki, dobro tempirani izlasci i dalje mogu funkcionirati."
        : score >= 76
          ? "Comfortable conditions create some inviting time outside. Check the highlighted window for the best available sample."
          : score >= 51
            ? "The outdoors is workable with a little preparation. Timing and an appropriate layer will matter."
            : "Indoor plans look more appealing for much of the available forecast. Short, well-timed outings may still work.",
    factors,
    bestWindow: best
      ? { startTime: best.localTime, endTime: addThreeHours(best.localTime), score: best.score }
      : null,
    usedTimes: used.map((interval) => interval.localTime),
  };
}

function representativeFor(
  items: ForecastInterval[],
  selectedDate: string,
  currentDate: string,
  now: number,
) {
  if (selectedDate === currentDate) {
    const upcoming = items.find((item) => item.dt * 1000 >= now - 30 * 60 * 1000);
    if (upcoming) return upcoming;
  }
  return (
    [...items].sort((a, b) => Math.abs(a.localHour - 12) - Math.abs(b.localHour - 12))[0] ??
    items[0]
  );
}

function daySummary(
  date: string,
  items: ForecastInterval[],
  currentDate: string,
  now: number,
): ForecastDay | null {
  const representative = representativeFor(items, date, currentDate, now);
  if (!representative) return null;
  const pops = items
    .map((item) => item.precipitationProbability)
    .filter((value): value is number => value !== null);
  return {
    date,
    minTemp: Math.round(Math.min(...items.map((item) => item.temperature))),
    maxTemp: Math.round(Math.max(...items.map((item) => item.temperature))),
    maxPrecipitation: pops.length > 0 ? Math.round(Math.max(...pops)) : null,
    condition: representative.description,
    icon: representative.icon,
    representativeDt: representative.dt,
    partial: items.length < 8,
    intervalCount: items.length,
  };
}

export function normalizeForecast(
  payload: ProviderForecast,
  location: LocationResult,
  sensitivity: Sensitivity,
  selectedDate?: string,
  now = Date.now(),
  fetchedAt = new Date(now).toISOString(),
  language: Language = "en",
): WeatherResponse {
  const timezoneOffset = payload.city.timezone;
  const intervals = payload.list.map((item) => {
    const parts = localParts(item.dt, timezoneOffset);
    const weather = item.weather[0] ?? {
      id: 800,
      main: "Clear",
      description: "Clear",
      icon: "01d",
    };
    const sample: Omit<ForecastInterval, "score"> = {
      dt: item.dt,
      localDate: parts.date,
      localTime: parts.time,
      localHour: parts.hour,
      temperature: Math.round(item.main.temp * 10) / 10,
      feelsLike: Math.round(item.main.feels_like * 10) / 10,
      condition: weather.main,
      description: weather.description,
      weatherId: weather.id,
      icon: weather.icon,
      isNight: weather.icon.endsWith("n"),
      humidity: item.main.humidity ?? null,
      windSpeed:
        item.wind?.speed === undefined ? null : Math.round(item.wind.speed * 3.6 * 10) / 10,
      windDirection: item.wind?.deg ?? null,
      precipitationProbability: item.pop === undefined ? null : Math.round(item.pop * 100),
      cloudCoverage: item.clouds?.all ?? null,
      pressure: item.main.pressure ?? null,
      rainVolume: item.rain?.["3h"] ?? null,
      snowVolume: item.snow?.["3h"] ?? null,
    };
    return { ...sample, score: calculateIntervalScore(sample, sensitivity) };
  });

  const currentDate = currentLocalDate(timezoneOffset, now);
  const groups = new Map<string, ForecastInterval[]>();
  for (const interval of intervals) {
    groups.set(interval.localDate, [...(groups.get(interval.localDate) ?? []), interval]);
  }
  const availableDates = [...groups.keys()].filter((date) => date >= currentDate);
  if (availableDates.length === 0)
    throw new Error(
      localized(
        language,
        "No current forecast dates are available.",
        "Nema dostupnih aktualnih datuma prognoze.",
      ),
    );
  const activeDate = selectedDate ?? availableDates[0] ?? currentDate;
  if (!availableDates.includes(activeDate))
    throw new Error(
      localized(
        language,
        "The forecast doesn't reach that date yet. Choose an available forecast day.",
        "Prognoza još ne obuhvaća taj datum. Odaberi jedan od dostupnih dana.",
      ),
    );
  const selected = groups.get(activeDate) ?? [];
  const days = availableDates.map((date) =>
    daySummary(date, groups.get(date) ?? [], currentDate, now),
  );
  const representative = representativeFor(selected, activeDate, currentDate, now);
  if (!representative)
    throw new Error(
      localized(
        language,
        "No forecast samples are available for this date.",
        "Za ovaj datum nema dostupnih uzoraka prognoze.",
      ),
    );
  const partial = selected.length < 8;
  return {
    location,
    timezoneOffset,
    fetchedAt,
    selectedDate: activeDate,
    intervals: selected,
    days: days.filter((day): day is ForecastDay => day !== null),
    daily: {
      minTemp: Math.round(Math.min(...selected.map((item) => item.temperature))),
      maxTemp: Math.round(Math.max(...selected.map((item) => item.temperature))),
      representative,
      partial,
      coverageLabel: partial
        ? localized(
            language,
            `Partial day · ${selected.length} available samples`,
            `Djelomičan dan · broj dostupnih uzoraka: ${selected.length}`,
          )
        : localized(
            language,
            "8 available three-hour samples",
            "8 dostupnih uzoraka u razmacima od tri sata",
          ),
    },
    outdoorScore: calculateOutdoorScore(selected, language),
  };
}
