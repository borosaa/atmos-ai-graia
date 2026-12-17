import { CalendarDays, ChevronDown, MapPin, RefreshCw, SlidersHorizontal } from "lucide-react";
import type {
  AcceptedQuestState,
  LocationResult,
  PackingState,
  Preferences,
  QuestHistoryRecord,
  RecommendationsResult,
  SideQuest,
  WeatherResponse,
} from "@/lib/atmos";
import { dayStorageKey } from "@/lib/atmos";
import { interpolate, useI18n } from "@/lib/i18n";
import { formatFetchedAt, formatForecastDate } from "@/lib/format";
import { CitySearch } from "./city-search";
import { WeatherHero } from "./weather-hero";
import { OutdoorScoreCard } from "./outdoor-score";
import {
  DailyBriefing,
  InsightsError,
  InsightsLoading,
  OutfitRecommendations,
  PackingChecklist,
  SmartDayPlanner,
  WeatherPrecautions,
} from "./insights";
import { SideQuestCard } from "./side-quest";
import { WeatherChart } from "./weather-chart";
import { ForecastOverview } from "./forecast-overview";
import { QuestHistory } from "./quest-history";
import { Button } from "@/components/ui/button";

interface DashboardProps {
  weather: WeatherResponse;
  preferences: Preferences;
  recommendations?: RecommendationsResult;
  recommendationsLoading: boolean;
  recommendationsError: string;
  weatherLoading: boolean;
  weatherError: string;
  quest: SideQuest | null;
  acceptedQuests: AcceptedQuestState;
  questLoading: boolean;
  questError: string;
  history: QuestHistoryRecord[];
  packing: PackingState;
  cityToday: string;
  onSelectLocation: (location: LocationResult) => void;
  onSelectDate: (date: string) => void;
  onOpenPreferences: () => void;
  onRefresh: () => void;
  onRetryRecommendations: () => void;
  onAcceptQuest: () => void;
  onCompleteQuest: () => void;
  onRegenerateQuest: () => void;
  onTogglePacking: (item: string) => void;
  onResetPacking: () => void;
  onClearHistory: () => void;
}

export function Dashboard(props: DashboardProps) {
  const { language, t } = useI18n();
  const { weather, recommendations, preferences } = props;
  const key = dayStorageKey(weather.location.id, weather.selectedDate);
  const accepted = props.acceptedQuests[key];
  const checked = (props.packing[key] ?? []).filter((name) =>
    recommendations?.packingChecklist.some((item) => item.item === name),
  );
  const questInterval =
    props.quest &&
    weather.intervals.find((item) => item.localTime === props.quest?.recommendedWindow.startTime);
  const weatherAdvisory = Boolean(
    accepted && props.quest?.environment === "outdoor" && (questInterval?.score ?? 0) < 45,
  );
  return (
    <main className="mx-auto w-full max-w-[1440px] px-3 pb-10 sm:px-6 lg:px-8">
      <section
        aria-label={t.dashboard.controlsAria}
        className="glass-card mb-4 grid gap-3 p-3 lg:grid-cols-[minmax(260px,1fr)_auto_auto_auto] lg:items-center"
      >
        <CitySearch onSelect={props.onSelectLocation} />
        <div className="relative">
          <label htmlFor="forecast-date" className="sr-only">
            {t.dashboard.dateLabel}
          </label>
          <CalendarDays className="pointer-events-none absolute left-3.5 top-3 size-4 text-muted-foreground" />
          <select
            id="forecast-date"
            value={weather.selectedDate}
            onChange={(event) => props.onSelectDate(event.target.value)}
            className="h-11 w-full appearance-none rounded-2xl border bg-card/70 pl-10 pr-9 text-sm outline-hidden focus:border-primary/50 focus:ring-3 focus:ring-primary/10 lg:w-48"
          >
            {weather.days.map((day) => (
              <option key={day.date} value={day.date}>
                {formatForecastDate(
                  day.date,
                  { weekday: "short", month: "short", day: "numeric" },
                  language,
                )}
                {day.partial ? ` · ${t.dashboard.partial}` : ""}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-3.5 size-4 text-muted-foreground" />
        </div>
        <button
          type="button"
          onClick={props.onOpenPreferences}
          className="flex h-11 items-center gap-2 rounded-2xl border bg-card/70 px-4 text-left text-xs transition-colors hover:border-primary/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <SlidersHorizontal className="size-4 text-primary" />
          <span>
            <span className="block font-medium">
              {t.labels.profiles[preferences.profile].title}
            </span>
            <span className="block text-[10px] text-muted-foreground">
              {interpolate(t.dashboard.interestsSelected, { count: preferences.interests.length })}
            </span>
          </span>
        </button>
        <Button
          variant="outline"
          className="h-11 rounded-2xl"
          disabled={props.weatherLoading}
          onClick={props.onRefresh}
        >
          <RefreshCw className={props.weatherLoading ? "animate-spin" : ""} /> {t.dashboard.refresh}
        </Button>
      </section>
      <div className="mb-4 flex items-center gap-2 px-2 text-xs text-muted-foreground">
        <MapPin className="size-3.5 text-primary" />
        <span>
          {weather.location.name}
          {weather.location.region ? `, ${weather.location.region}` : ""}
        </span>
        <span>·</span>
        <span>{t.dashboard.localForecast}</span>
      </div>

      {props.weatherError && (
        <p
          role="alert"
          className="mb-4 rounded-2xl border border-sunlight/20 bg-sunlight/5 px-4 py-3 text-xs leading-5 text-sunlight"
        >
          {interpolate(t.dashboard.refreshFailed, {
            time: formatFetchedAt(weather.fetchedAt, language),
            error: props.weatherError,
          })}
        </p>
      )}
      <div className="space-y-4">
        <WeatherHero weather={weather} />
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {props.recommendationsLoading ? (
              <InsightsLoading />
            ) : recommendations ? (
              <DailyBriefing text={recommendations.dailyBriefing} preferences={preferences} />
            ) : (
              <InsightsError
                message={props.recommendationsError}
                onRetry={props.onRetryRecommendations}
              />
            )}
          </div>
          <div className="lg:col-span-4">
            <OutdoorScoreCard score={weather.outdoorScore} />
          </div>
        </div>
        <div className="grid items-stretch gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <SideQuestCard
              quest={props.quest}
              {...(accepted ? { accepted } : {})}
              selectedDate={weather.selectedDate}
              cityToday={props.cityToday}
              loading={props.questLoading || (props.recommendationsLoading && !props.quest)}
              error={props.questError}
              weatherAdvisory={weatherAdvisory}
              onAccept={props.onAcceptQuest}
              onComplete={props.onCompleteQuest}
              onRegenerate={props.onRegenerateQuest}
            />
          </div>
          <div className="xl:col-span-5">
            {recommendations ? (
              <OutfitRecommendations outfit={recommendations.outfit} />
            ) : props.recommendationsLoading ? (
              <InsightsLoading />
            ) : (
              <InsightsError
                message={t.dashboard.outfitUnavailable}
                onRetry={props.onRetryRecommendations}
              />
            )}
          </div>
        </div>
        <div className="grid items-stretch gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <WeatherChart intervals={weather.intervals} />
          </div>
          <div className="xl:col-span-5">
            {recommendations ? (
              <SmartDayPlanner items={recommendations.dayPlanner} />
            ) : props.recommendationsLoading ? (
              <InsightsLoading />
            ) : (
              <InsightsError
                message={t.dashboard.plannerUnavailable}
                onRetry={props.onRetryRecommendations}
              />
            )}
          </div>
        </div>
        {recommendations && (
          <div className="grid items-stretch gap-4 lg:grid-cols-2">
            <PackingChecklist
              items={recommendations.packingChecklist}
              checked={checked}
              onToggle={props.onTogglePacking}
              onReset={props.onResetPacking}
            />
            <WeatherPrecautions items={recommendations.precautions} />
          </div>
        )}
        <ForecastOverview
          days={weather.days}
          selectedDate={weather.selectedDate}
          onSelect={props.onSelectDate}
        />
        <QuestHistory
          history={props.history}
          today={props.cityToday}
          onClear={props.onClearHistory}
        />
      </div>
      <footer className="flex flex-col gap-3 px-2 py-8 text-[11px] leading-5 text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          {t.dashboard.poweredBy} <span className="mx-1">·</span>{" "}
          {recommendations && (
            <>
              <span data-testid="ai-provider">
                {interpolate(t.dashboard.personalizedBy, {
                  provider:
                    recommendations.provider === "openai"
                      ? t.dashboard.providerOpenai
                      : t.dashboard.providerGroq,
                })}
              </span>{" "}
              <span className="mx-1">·</span>{" "}
            </>
          )}
          {interpolate(t.dashboard.fetched, {
            time: formatFetchedAt(weather.fetchedAt, language),
          })}
        </p>
        <p className="max-w-xl">{t.dashboard.disclaimer}</p>
      </footer>
    </main>
  );
}
