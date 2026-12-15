import { ArrowRight, CloudSun, Compass, Sparkles } from "lucide-react";
import type { LocationResult } from "@/lib/atmos";
import { useI18n } from "@/lib/i18n";
import { CitySearch } from "./city-search";

const examples: LocationResult[] = [
  { id: "45.8150,15.9819", name: "Zagreb", country: "HR", region: null, lat: 45.815, lon: 15.9819 },
  { id: "48.8566,2.3522", name: "Paris", country: "FR", region: null, lat: 48.8566, lon: 2.3522 },
  {
    id: "35.6762,139.6503",
    name: "Tokyo",
    country: "JP",
    region: null,
    lat: 35.6762,
    lon: 139.6503,
  },
];

export function Welcome({
  onSelect,
  error,
}: {
  onSelect: (location: LocationResult) => void;
  error?: string;
}) {
  const { t } = useI18n();
  return (
    <main className="mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-12 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:pb-24 lg:pt-14">
      <section className="max-w-2xl">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border bg-card/60 px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" /> {t.welcome.badge}
        </div>
        <h1 className="balance text-5xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
          {t.welcome.titleStart}
          <span className="text-primary">{t.welcome.titleAccent}</span>
        </h1>
        <p className="balance mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
          {t.welcome.description}
        </p>
        <div className="mt-8 max-w-xl">
          <CitySearch onSelect={onSelect} autoFocus large />
          {error && (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="mr-1">{t.welcome.try}</span>
            {examples.map((city) => (
              <button
                key={city.id}
                type="button"
                onClick={() => onSelect(city)}
                className="rounded-full border bg-card/50 px-3 py-1.5 transition-colors hover:border-primary/30 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-6 text-xs leading-5 text-muted-foreground">{t.welcome.footer}</p>
      </section>

      <section
        aria-label={t.welcome.featuresAria}
        className="relative mx-auto hidden w-full max-w-lg lg:block"
      >
        <div className="absolute -inset-20 -z-10 rounded-full bg-primary/10 blur-3xl" />
        <div className="glass-card relative overflow-hidden p-6 shadow-2xl">
          <div className="flex items-start justify-between">
            <div>
              <p className="section-kicker">{t.welcome.cardKicker}</p>
              <p className="mt-3 text-2xl font-medium tracking-tight">
                {t.welcome.cardTitleLine1}
                <br />
                {t.welcome.cardTitleLine2}
              </p>
            </div>
            <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <CloudSun className="size-7" />
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border bg-secondary/45 p-5">
              <Sparkles className="size-5 text-violet-soft" />
              <p className="mt-5 text-sm font-medium">{t.welcome.madeTitle}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {t.welcome.madeDescription}
              </p>
            </div>
            <div className="translate-y-5 rounded-2xl border bg-primary/10 p-5">
              <Compass className="size-5 text-primary" />
              <p className="mt-5 text-sm font-medium">{t.welcome.questTitle}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {t.welcome.questDescription}
              </p>
            </div>
          </div>
          <div className="mt-10 flex items-center justify-between border-t pt-5 text-xs text-muted-foreground">
            <span>{t.welcome.localPrivate}</span>
            <ArrowRight className="size-4 text-primary" />
          </div>
        </div>
      </section>
    </main>
  );
}
