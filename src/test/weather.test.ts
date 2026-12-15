import { describe, expect, it } from "vitest";
import { calculateIntervalScore, localParts, normalizeForecast } from "@/lib/weather";
import type { LocationResult } from "@/lib/atmos";
import type { ProviderForecast, ProviderForecastItem } from "@/lib/weather";

const location: LocationResult = {
  id: "45.8150,15.9819",
  name: "Zagreb",
  country: "HR",
  region: null,
  lat: 45.815,
  lon: 15.9819,
};
const now = Date.UTC(2026, 11, 15, 8);

function sample(dt: number, overrides: Partial<ProviderForecastItem> = {}): ProviderForecastItem {
  return {
    dt,
    main: { temp: 12, feels_like: 10, humidity: 70, pressure: 1014 },
    weather: [{ id: 802, main: "Clouds", description: "scattered clouds", icon: "03d" }],
    ...overrides,
  };
}

describe("forecast normalization", () => {
  it("uses destination-local dates for positive and negative timezone offsets", () => {
    expect(localParts(0, 3600)).toEqual({ date: "1970-01-01", time: "01:00", hour: 1 });
    expect(localParts(0, -1800)).toEqual({ date: "1969-12-31", time: "23:30", hour: 23 });
  });

  it("converts wind and precipitation probability without inventing missing measurements", () => {
    const start = Date.UTC(2026, 11, 15, 11) / 1000;
    const payload: ProviderForecast = {
      city: { timezone: 0 },
      list: [sample(start, { wind: { speed: 10 }, pop: 0.25 })],
    };
    const result = normalizeForecast(payload, location, "neutral", "2026-12-15", now);
    expect(result.intervals[0]?.windSpeed).toBe(36);
    expect(result.intervals[0]?.precipitationProbability).toBe(25);
    expect(result.intervals[0]?.rainVolume).toBeNull();
    expect(result.intervals[0]?.cloudCoverage).toBeNull();
  });

  it("derives only available dates and marks partial local days", () => {
    const start = Date.UTC(2026, 11, 15, 9) / 1000;
    const payload = {
      city: { timezone: 3600 },
      list: [0, 1, 2].map((offset) => sample(start + offset * 10800)),
    };
    const result = normalizeForecast(payload, location, "neutral", undefined, now);
    expect(result.days.map((day) => day.date)).toEqual(["2026-12-15"]);
    expect(result.daily.partial).toBe(true);
    expect(result.daily.coverageLabel).toContain("3 available samples");
  });

  it("selects the first available day when today has no remaining samples", () => {
    const start = Date.UTC(2026, 11, 16, 0) / 1000;
    const payload = { city: { timezone: 0 }, list: [sample(start)] };
    const lateNow = Date.UTC(2026, 11, 15, 22);
    const result = normalizeForecast(payload, location, "neutral", undefined, lateNow);
    expect(result.selectedDate).toBe("2026-12-16");
  });

  it("selects the future interval nearest local midday", () => {
    const start = Date.UTC(2026, 11, 16, 8) / 1000;
    const payload = {
      city: { timezone: 0 },
      list: [0, 1, 2].map((offset) => sample(start + offset * 10800)),
    };
    const result = normalizeForecast(payload, location, "neutral", "2026-12-16", now);
    expect(result.daily.representative.localTime).toBe("11:00");
  });

  it("localizes Croatian labels without changing numerical scores", () => {
    const start = Date.UTC(2026, 11, 15, 11) / 1000;
    const payload = { city: { timezone: 0 }, list: [sample(start)] };
    const english = normalizeForecast(payload, location, "neutral", "2026-12-15", now);
    const croatianPayload = {
      city: { timezone: 0 },
      list: [
        sample(start, {
          weather: [{ id: 802, main: "Clouds", description: "blaga naoblaka", icon: "03d" }],
        }),
      ],
    };
    const croatian = normalizeForecast(
      croatianPayload,
      location,
      "neutral",
      "2026-12-15",
      now,
      new Date(now).toISOString(),
      "hr",
    );
    expect(croatian.daily.coverageLabel).toContain("broj dostupnih uzoraka: 1");
    expect(croatian.outdoorScore.factors[0]).toContain("Prosječna");
    expect(croatian.days[0]?.condition).toBe("blaga naoblaka");
    expect(croatian.outdoorScore.score).toBe(english.outdoorScore.score);
  });

  it("rejects a date outside the rolling forecast horizon", () => {
    const start = Date.UTC(2026, 11, 15, 9) / 1000;
    expect(() =>
      normalizeForecast(
        { city: { timezone: 0 }, list: [sample(start)] },
        location,
        "neutral",
        "2026-12-20",
        now,
      ),
    ).toThrow("doesn't reach");
  });
});

describe("outdoor suitability score", () => {
  const pleasant = { feelsLike: 22, precipitationProbability: 0, windSpeed: 5, weatherId: 800 };
  it("rewards pleasant conditions", () => {
    expect(calculateIntervalScore(pleasant, "neutral")).toBeGreaterThanOrEqual(91);
  });

  it("reduces the score for rain and for cold-sensitive users", () => {
    const rainy = calculateIntervalScore(
      { ...pleasant, precipitationProbability: 90, weatherId: 500 },
      "neutral",
    );
    const cold = calculateIntervalScore({ ...pleasant, feelsLike: 5 }, "cold");
    const neutral = calculateIntervalScore({ ...pleasant, feelsLike: 5 }, "neutral");
    expect(rainy).toBeLessThan(calculateIntervalScore(pleasant, "neutral"));
    expect(cold).toBeLessThan(neutral);
  });

  it("caps potentially hazardous thunderstorm conditions", () => {
    expect(calculateIntervalScore({ ...pleasant, weatherId: 210 }, "neutral")).toBeLessThanOrEqual(
      20,
    );
  });

  it("caps very strong wind and extreme heat", () => {
    expect(calculateIntervalScore({ ...pleasant, windSpeed: 65 }, "neutral")).toBeLessThanOrEqual(
      25,
    );
    expect(calculateIntervalScore({ ...pleasant, feelsLike: 40 }, "hot")).toBeLessThanOrEqual(20);
  });

  it("always stays between zero and one hundred", () => {
    expect(
      calculateIntervalScore(
        { feelsLike: -50, precipitationProbability: 100, windSpeed: 200, weatherId: 600 },
        "cold",
      ),
    ).toBeGreaterThanOrEqual(0);
    expect(calculateIntervalScore(pleasant, "neutral")).toBeLessThanOrEqual(100);
  });
});
