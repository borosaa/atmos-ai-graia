import type { ForecastDay } from "@/lib/atmos";
import { formatForecastDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { WeatherIcon } from "./weather-icon";
import { interpolate, useI18n } from "@/lib/i18n";

export function ForecastOverview({
  days,
  selectedDate,
  onSelect,
}: {
  days: ForecastDay[];
  selectedDate: string;
  onSelect: (date: string) => void;
}) {
  const { language, t } = useI18n();
  return (
    <section aria-labelledby="forecast-title" className="glass-card p-5 sm:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="section-kicker">{t.forecast.kicker}</p>
          <h2 id="forecast-title" className="mt-1.5 text-lg font-medium tracking-tight">
            {t.forecast.title}
          </h2>
        </div>
        <p className="hidden text-xs text-muted-foreground sm:block">{t.forecast.rolling}</p>
      </div>
      <div className="thin-scroll -mx-1 mt-5 flex snap-x gap-2 overflow-x-auto px-1 pb-2">
        {days.map((day) => {
          const selected = day.date === selectedDate;
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelect(day.date)}
              aria-pressed={selected}
              className={cn(
                "min-w-[145px] flex-1 snap-start rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-primary/40 bg-primary/10" : "bg-secondary/35",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">
                    {formatForecastDate(day.date, { weekday: "short" }, language)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {formatForecastDate(day.date, { month: "short", day: "numeric" }, language)}
                  </p>
                </div>
                <WeatherIcon icon={day.icon} className="size-6 text-primary" />
              </div>
              <p className="mt-5 text-lg font-light">
                <span>{day.maxTemp}°</span>
                <span className="ml-2 text-sm text-muted-foreground">{day.minTemp}°</span>
              </p>
              <p className="mt-1 truncate text-[11px] capitalize text-muted-foreground">
                {day.condition}
              </p>
              <div className="mt-3 flex items-center justify-between text-[10px] text-muted-foreground">
                <span>
                  {interpolate(t.forecast.rain, {
                    value: day.maxPrecipitation === null ? "—" : `${day.maxPrecipitation}%`,
                  })}
                </span>
                {day.partial && <span title={t.forecast.partialTitle}>{t.forecast.partial}</span>}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
