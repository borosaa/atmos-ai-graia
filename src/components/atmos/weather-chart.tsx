import { useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ForecastInterval } from "@/lib/atmos";
import { cn } from "@/lib/utils";

type ChartMode = "temperature" | "feelsLike" | "rain" | "wind";
const modes: Array<{ id: ChartMode; label: string; unit: string }> = [
  { id: "temperature", label: "Temperature", unit: "°C" },
  { id: "feelsLike", label: "Feels like", unit: "°C" },
  { id: "rain", label: "Rain chance", unit: "%" },
  { id: "wind", label: "Wind", unit: " km/h" },
];

export function WeatherChart({ intervals }: { intervals: ForecastInterval[] }) {
  const [mode, setMode] = useState<ChartMode>("temperature");
  const selected = modes.find((item) => item.id === mode) ?? modes[0]!;
  const data = intervals.map((interval) => ({
    time: interval.localTime,
    temperature: interval.temperature,
    feelsLike: interval.feelsLike,
    rain: interval.precipitationProbability,
    wind: interval.windSpeed,
  }));
  return (
    <section className="glass-card p-5 sm:p-6" aria-labelledby="chart-title">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="section-kicker">Three-hour detail</p>
          <h2 id="chart-title" className="mt-1.5 text-lg font-medium tracking-tight">
            Watch the day change.
          </h2>
        </div>
        <div
          className="thin-scroll flex gap-1 overflow-x-auto rounded-xl bg-secondary/55 p-1"
          aria-label="Chart measurement"
        >
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              aria-pressed={mode === item.id}
              className={cn(
                "min-h-8 whitespace-nowrap rounded-lg px-3 text-xs transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                mode === item.id
                  ? "bg-card font-medium text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 h-[250px] w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -22 }}>
            <defs>
              <linearGradient id="atmosArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 6" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              dy={8}
            />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              unit={selected.unit}
              domain={["auto", "auto"]}
            />
            <Tooltip
              cursor={{ stroke: "var(--border)" }}
              contentStyle={{
                background: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                color: "var(--foreground)",
                fontSize: "12px",
              }}
              formatter={(value) => [`${String(value)}${selected.unit}`, selected.label]}
              labelFormatter={(label) => `${String(label)} local time`}
            />
            <Area
              type="monotone"
              dataKey={mode}
              stroke="var(--primary)"
              strokeWidth={2.2}
              fill="url(#atmosArea)"
              connectNulls={false}
              activeDot={{ r: 4, fill: "var(--primary)" }}
              isAnimationActive={false}
            />
            {mode === "temperature" && (
              <Line
                type="monotone"
                dataKey="feelsLike"
                stroke="var(--muted-foreground)"
                strokeDasharray="5 5"
                dot={false}
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        Forecast data is available in three-hour intervals. Lines connect samples; they do not add
        hourly predictions.{mode === "temperature" ? " Dashed line: feels-like temperature." : ""}
      </p>
      <details className="sr-only">
        <summary>Chart data table</summary>
        <ul>
          {intervals.map((interval) => (
            <li key={interval.dt}>
              {interval.localTime}: temperature {interval.temperature} Celsius, feels like{" "}
              {interval.feelsLike}, rain probability{" "}
              {interval.precipitationProbability ?? "not reported"} percent, wind{" "}
              {interval.windSpeed ?? "not reported"} kilometers per hour.
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
