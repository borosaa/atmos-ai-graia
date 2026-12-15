import {
  CalendarDays,
  Cloud,
  Droplets,
  Gauge,
  MapPin,
  Navigation,
  Umbrella,
  Wind,
} from "lucide-react";
import type { WeatherResponse } from "@/lib/atmos";
import { formatForecastDate, windDirection } from "@/lib/format";
import { WeatherIcon } from "./weather-icon";
import { countryName, weatherTheme } from "@/lib/weather-display";
import { interpolate, useI18n } from "@/lib/i18n";

function Metric({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Wind;
  label: string;
  value: string;
  detail?: string | undefined;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/7 p-3.5 backdrop-blur-md">
      <div className="flex items-center gap-2 text-[11px] text-white/65">
        <Icon className="size-3.5" aria-hidden="true" /> {label}
      </div>
      <p className="mt-2 text-sm font-medium text-white">{value}</p>
      {detail && <p className="mt-0.5 text-[10px] text-white/55">{detail}</p>}
    </div>
  );
}

export function WeatherHero({ weather }: { weather: WeatherResponse }) {
  const { language, t } = useI18n();
  const { daily } = weather;
  const current = daily.representative;
  return (
    <section
      aria-labelledby="weather-heading"
      className="weather-hero p-5 sm:p-7 lg:p-9"
      data-weather={weatherTheme(current.weatherId, current.isNight)}
    >
      <div className="hero-grid" />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" /> {weather.location.name},{" "}
              {countryName(weather.location.country, language)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" />{" "}
              {formatForecastDate(weather.selectedDate, undefined, language)}
            </span>
          </div>
          <div className="mt-8 flex items-start gap-5">
            <div>
              <div className="flex items-start">
                <span
                  id="weather-heading"
                  className="text-[6.5rem] font-light leading-[0.85] tracking-[-0.08em] sm:text-[8rem]"
                >
                  {Math.round(current.temperature)}
                </span>
                <span className="ml-1 mt-1 text-3xl font-light text-white/80">°C</span>
              </div>
              <p className="mt-5 text-xl font-medium capitalize tracking-tight text-white">
                {current.description}
              </p>
              <p className="mt-1.5 text-sm text-white/65">
                {interpolate(t.weather.feelsLike, { temperature: Math.round(current.feelsLike) })}{" "}
                <span className="mx-1.5 text-white/30">·</span>{" "}
                {interpolate(t.weather.highLow, { max: daily.maxTemp, min: daily.minTemp })}
              </p>
            </div>
            <WeatherIcon
              weatherId={current.weatherId}
              icon={current.icon}
              className="ml-auto size-20 shrink-0 text-white/85 drop-shadow-xl sm:size-24"
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-white/60">
            <span>{interpolate(t.weather.sampleAt, { time: current.localTime })}</span>
            <span aria-hidden="true">·</span>
            <span>
              {daily.coverageLabel}; {t.weather.highsLows}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
          <Metric
            icon={Droplets}
            label={t.weather.humidity}
            value={current.humidity === null ? "—" : `${current.humidity}%`}
          />
          <Metric
            icon={Wind}
            label={t.weather.wind}
            value={current.windSpeed === null ? "—" : `${Math.round(current.windSpeed)} km/h`}
            detail={windDirection(current.windDirection, language)}
          />
          <Metric
            icon={Umbrella}
            label={t.weather.rainChance}
            value={
              current.precipitationProbability === null
                ? "—"
                : `${current.precipitationProbability}%`
            }
          />
          <Metric
            icon={Gauge}
            label={t.weather.pressure}
            value={current.pressure === null ? "—" : `${current.pressure} hPa`}
          />
          <Metric
            icon={Cloud}
            label={t.weather.cloudCover}
            value={current.cloudCoverage === null ? "—" : `${current.cloudCoverage}%`}
          />
          <Metric
            icon={Navigation}
            label={t.weather.direction}
            value={windDirection(current.windDirection, language)}
            detail={current.windDirection === null ? undefined : `${current.windDirection}°`}
          />
        </div>
      </div>
    </section>
  );
}

export function WeatherHeroSkeleton() {
  const { t } = useI18n();
  return (
    <div className="weather-hero min-h-[365px] p-8" aria-label={t.weather.loading}>
      <div className="skeleton h-4 w-52 bg-white/10" />
      <div className="skeleton mt-12 h-28 w-64 bg-white/10" />
      <div className="skeleton mt-6 h-5 w-56 bg-white/10" />
      <div className="mt-8 grid grid-cols-3 gap-3">
        <div className="skeleton h-20 bg-white/10" />
        <div className="skeleton h-20 bg-white/10" />
        <div className="skeleton h-20 bg-white/10" />
      </div>
    </div>
  );
}
