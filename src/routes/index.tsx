import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AppHeader } from "@/components/atmos/app-header";
import { Welcome } from "@/components/atmos/welcome";
import { Dashboard } from "@/components/atmos/dashboard";
import { PreferencesDialog } from "@/components/atmos/preferences-dialog";
import { WeatherHeroSkeleton } from "@/components/atmos/weather-hero";
import {
  getIntegrationStatus,
  getRecommendations,
  getWeather,
  regenerateQuest,
} from "@/lib/atmos.functions";
import {
  dayStorageKey,
  defaultPreferences,
  type AcceptedQuestState,
  type LocationResult,
  type PackingState,
  type Preferences,
  type QuestHistoryRecord,
  type RecommendationInput,
  type SideQuest,
  type Theme,
} from "@/lib/atmos";
import { localStore } from "@/lib/storage";
import { currentLocalDate } from "@/lib/weather";
import { canCompleteQuest, hasDuplicateCompletion } from "@/lib/quest";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Atmos AI — Personal Weather & Lifestyle Assistant" },
      {
        name: "description",
        content:
          "Real forecasts, personalized outfits and plans, plus a weather-aware daily side quest.",
      },
      { property: "og:title", content: "Atmos AI — Make the most of your day" },
      {
        property: "og:description",
        content:
          "Don't just check the weather. Discover what to wear, when to go out, and one small adventure.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function Index() {
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [requestedDate, setRequestedDate] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [theme, setTheme] = useState<Theme>("dark");
  const [acceptedQuests, setAcceptedQuests] = useState<AcceptedQuestState>({});
  const [history, setHistory] = useState<QuestHistoryRecord[]>([]);
  const [packing, setPacking] = useState<PackingState>({});
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [restored, setRestored] = useState(false);
  const [questOverride, setQuestOverride] = useState<{ key: string; quest: SideQuest } | null>(
    null,
  );

  const integrationFn = useServerFn(getIntegrationStatus);
  const weatherFn = useServerFn(getWeather);
  const recommendationsFn = useServerFn(getRecommendations);
  const regenerateFn = useServerFn(regenerateQuest);

  useEffect(() => {
    setLocation(localStore.location());
    setPreferences(localStore.preferences());
    setTheme(localStore.theme());
    setAcceptedQuests(localStore.accepted());
    setHistory(localStore.history());
    setPacking(localStore.packing());
    setRestored(true);
  }, []);

  useEffect(() => {
    const dark =
      theme === "dark" ||
      (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    localStore.saveTheme(theme);
  }, [theme]);

  const integrationQuery = useQuery({
    queryKey: ["integration-status"],
    queryFn: () => integrationFn(),
    staleTime: 60_000,
  });
  const weatherQuery = useQuery({
    queryKey: ["weather", location?.id, requestedDate, preferences.sensitivity],
    enabled: restored && Boolean(location),
    retry: 1,
    staleTime: 60_000,
    queryFn: () => {
      if (!location) throw new Error("Choose a city first.");
      return weatherFn({
        data: {
          lat: location.lat,
          lon: location.lon,
          locationName: location.name,
          country: location.country,
          region: location.region,
          sensitivity: preferences.sensitivity,
          ...(requestedDate ? { date: requestedDate } : {}),
        },
      });
    },
  });
  const weather = weatherQuery.data;
  const activeDate = requestedDate ?? weather?.selectedDate ?? null;
  const recentQuestTitles = useMemo(
    () =>
      [
        ...history.map((item) => item.title),
        ...Object.values(acceptedQuests).map((item) => item.quest.title),
      ].slice(-8),
    [history, acceptedQuests],
  );

  function recommendationInput(): RecommendationInput {
    if (!location || !activeDate) throw new Error("Choose a city and date first.");
    return {
      lat: location.lat,
      lon: location.lon,
      locationName: location.name,
      country: location.country,
      region: location.region,
      date: activeDate,
      sensitivity: preferences.sensitivity,
      profile: preferences.profile,
      interests: preferences.interests,
      recentQuestTitles,
    };
  }

  const recommendationsQuery = useQuery({
    queryKey: [
      "recommendations",
      location?.id,
      activeDate,
      weather?.fetchedAt,
      preferences.profile,
      preferences.sensitivity,
      [...preferences.interests].sort().join(","),
    ],
    enabled: restored && Boolean(location && activeDate && weather),
    retry: false,
    queryFn: () => recommendationsFn({ data: recommendationInput() }),
  });
  const recommendations = recommendationsQuery.data;
  const questKey = location && activeDate ? dayStorageKey(location.id, activeDate) : "";
  const accepted = acceptedQuests[questKey];
  const generatedQuest =
    questOverride?.key === questKey ? questOverride.quest : recommendations?.sideQuest;
  const quest = accepted?.quest ?? generatedQuest ?? null;

  const regenerateMutation = useMutation({
    mutationFn: () =>
      regenerateFn({
        data: {
          ...recommendationInput(),
          recentQuestTitles: [
            ...new Set(
              [...recentQuestTitles, quest?.title].filter((title): title is string =>
                Boolean(title),
              ),
            ),
          ].slice(-8),
        },
      }),
    onSuccess: (newQuest) => {
      if (!questKey) return;
      if (acceptedQuests[questKey]) {
        const next = { ...acceptedQuests };
        delete next[questKey];
        setAcceptedQuests(next);
        localStore.saveAccepted(next);
      }
      setQuestOverride({ key: questKey, quest: newQuest });
    },
  });

  function selectLocation(next: LocationResult) {
    setLocation(next);
    setRequestedDate(null);
    setQuestOverride(null);
    localStore.saveLocation(next);
  }

  function selectDate(date: string) {
    setRequestedDate(date);
    setQuestOverride(null);
  }

  function savePreferences(next: Preferences) {
    setPreferences(next);
    localStore.savePreferences(next);
  }

  function acceptQuest() {
    if (!quest || !questKey || accepted) return;
    const next = {
      ...acceptedQuests,
      [questKey]: {
        quest,
        status: "accepted" as const,
        acceptedAt: new Date().toISOString(),
        completedAt: null,
      },
    };
    setAcceptedQuests(next);
    localStore.saveAccepted(next);
  }

  function completeQuest() {
    if (
      !weather ||
      !location ||
      !activeDate ||
      !accepted ||
      accepted.status !== "accepted" ||
      !canCompleteQuest(activeDate, currentLocalDate(weather.timezoneOffset), false)
    )
      return;
    const completedAt = new Date().toISOString();
    const id = `${questKey}:${accepted.acceptedAt}`;
    if (hasDuplicateCompletion(history, id)) return;
    const record: QuestHistoryRecord = {
      id,
      title: accepted.quest.title,
      category: accepted.quest.category,
      city: location.name,
      country: location.country,
      locationId: location.id,
      selectedDate: activeDate,
      completedAt,
      durationMinutes: accepted.quest.durationMinutes,
      environment: accepted.quest.environment,
      status: "completed",
    };
    const nextAccepted = {
      ...acceptedQuests,
      [questKey]: { ...accepted, status: "completed" as const, completedAt },
    };
    const nextHistory = [...history, record];
    setAcceptedQuests(nextAccepted);
    setHistory(nextHistory);
    localStore.saveAccepted(nextAccepted);
    localStore.saveHistory(nextHistory);
  }

  function togglePacking(item: string) {
    const current = (packing[questKey] ?? []).filter((name) =>
      recommendations?.packingChecklist.some((entry) => entry.item === name),
    );
    const next = {
      ...packing,
      [questKey]: current.includes(item)
        ? current.filter((name) => name !== item)
        : [...current, item],
    };
    setPacking(next);
    localStore.savePacking(next);
  }

  function resetPacking() {
    const next = { ...packing, [questKey]: [] };
    setPacking(next);
    localStore.savePacking(next);
  }

  function regenerate() {
    if (!quest || regenerateMutation.isPending || accepted?.status === "completed") return;
    if (
      accepted &&
      !window.confirm(
        "Replace your accepted quest? The original accepted quest will be removed only if a new one is ready. Completed history is never changed.",
      )
    )
      return;
    regenerateMutation.mutate();
  }

  const cityToday = weather
    ? currentLocalDate(weather.timezoneOffset)
    : new Date().toISOString().slice(0, 10);
  const setupMessage =
    integrationQuery.data && !integrationQuery.data.weatherConfigured
      ? "Setup needed: add your OpenWeatherMap API key to load real weather. No forecast is shown until then."
      : undefined;

  return (
    <div className="atmos-shell flex min-h-screen flex-col">
      <AppHeader
        theme={theme}
        onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
        onOpenPreferences={() => setPreferencesOpen(true)}
      />
      {!weather ? (
        weatherQuery.isFetching ? (
          <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
            <WeatherHeroSkeleton />
          </main>
        ) : (
          <Welcome
            onSelect={selectLocation}
            {...(setupMessage || weatherQuery.error
              ? {
                  error:
                    setupMessage ??
                    errorMessage(
                      weatherQuery.error,
                      "The forecast couldn't be loaded. Please try again.",
                    ),
                }
              : {})}
          />
        )
      ) : (
        <Dashboard
          weather={weather}
          preferences={preferences}
          {...(recommendations ? { recommendations } : {})}
          recommendationsLoading={recommendationsQuery.isPending}
          recommendationsError={errorMessage(
            recommendationsQuery.error,
            "Your forecast is ready. Personalized insights are temporarily unavailable.",
          )}
          weatherLoading={weatherQuery.isFetching}
          weatherError={errorMessage(weatherQuery.error, "")}
          quest={quest}
          acceptedQuests={acceptedQuests}
          questLoading={regenerateMutation.isPending}
          questError={errorMessage(regenerateMutation.error, "")}
          history={history}
          packing={packing}
          cityToday={cityToday}
          onSelectLocation={selectLocation}
          onSelectDate={selectDate}
          onOpenPreferences={() => setPreferencesOpen(true)}
          onRefresh={() => {
            void weatherQuery.refetch();
          }}
          onRetryRecommendations={() => {
            void recommendationsQuery.refetch();
          }}
          onAcceptQuest={acceptQuest}
          onCompleteQuest={completeQuest}
          onRegenerateQuest={regenerate}
          onTogglePacking={togglePacking}
          onResetPacking={resetPacking}
          onClearHistory={() => {
            setHistory([]);
            localStore.saveHistory([]);
          }}
        />
      )}
      <PreferencesDialog
        open={preferencesOpen}
        onOpenChange={setPreferencesOpen}
        preferences={preferences}
        onSave={savePreferences}
      />
    </div>
  );
}
