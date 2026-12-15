import {
  BriefcaseBusiness,
  Camera,
  Check,
  ChevronDown,
  CloudLightning,
  Coffee,
  Droplets,
  Dumbbell,
  Footprints,
  Glasses,
  Layers3,
  Shield,
  Shirt,
  Snowflake,
  Sparkles,
  Sun,
  Thermometer,
  Umbrella,
  Utensils,
  Wind,
  Backpack,
  BookOpen,
  type LucideIcon,
} from "lucide-react";
import type { Preferences, Recommendations } from "@/lib/atmos";
import { cn } from "@/lib/utils";
import { interpolate, useI18n } from "@/lib/i18n";

const plannerIcons: Record<string, LucideIcon> = {
  footprints: Footprints,
  coffee: Coffee,
  book: BookOpen,
  dumbbell: Dumbbell,
  camera: Camera,
  briefcase: BriefcaseBusiness,
  sparkles: Sparkles,
  utensils: Utensils,
};
const packingIcons: Record<string, LucideIcon> = {
  umbrella: Umbrella,
  droplets: Droplets,
  sun: Sun,
  glasses: Glasses,
  shirt: Shirt,
  wind: Wind,
  backpack: Backpack,
  snowflake: Snowflake,
};
const precautionIcons: Record<string, LucideIcon> = {
  umbrella: Umbrella,
  wind: Wind,
  thermometer: Thermometer,
  snowflake: Snowflake,
  "cloud-lightning": CloudLightning,
  shield: Shield,
};

export function DailyBriefing({ text, preferences }: { text: string; preferences: Preferences }) {
  const { t } = useI18n();
  const tailored = interpolate(t.insights.tailored, {
    profile: t.labels.profiles[preferences.profile].title,
  });
  return (
    <section
      className="glass-card card-hover relative h-full overflow-hidden p-5 sm:p-6"
      aria-labelledby="briefing-title"
    >
      <div className="absolute inset-y-0 left-0 w-0.5 bg-linear-to-b from-primary via-violet-soft to-transparent" />
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <p className="section-kicker">{t.insights.briefingKicker}</p>
        </div>
        <span className="hidden text-[11px] text-muted-foreground sm:block">{tailored}</span>
      </div>
      <h2 id="briefing-title" className="sr-only">
        {t.insights.briefingTitle}
      </h2>
      <p className="balance mt-5 text-lg leading-8 tracking-[-0.015em] text-foreground/90 sm:text-xl">
        {text}
      </p>
      <p className="mt-5 text-[11px] text-muted-foreground sm:hidden">{tailored}</p>
    </section>
  );
}

export function OutfitRecommendations({ outfit }: { outfit: Recommendations["outfit"] }) {
  const { t } = useI18n();
  const pieces = [
    { label: t.insights.upperBody, piece: outfit.upperBody, icon: Shirt },
    { label: t.insights.lowerBody, piece: outfit.lowerBody, icon: Layers3 },
    { label: t.insights.outerwear, piece: outfit.outerwear, icon: Layers3 },
    { label: t.insights.footwear, piece: outfit.footwear, icon: Footprints },
    ...outfit.accessories.map((piece, index) => ({
      label: index === 0 ? t.insights.accessories : t.insights.alsoPacking,
      piece,
      icon: Sparkles,
    })),
  ];
  return (
    <section className="glass-card h-full p-5 sm:p-6" aria-labelledby="outfit-title">
      <p className="section-kicker">{t.insights.outfitKicker}</p>
      <h2 id="outfit-title" className="mt-1.5 text-lg font-medium tracking-tight">
        {t.insights.outfitTitle}
      </h2>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {pieces.map(
          ({ label, piece, icon: Icon }, index) =>
            piece && (
              <div key={`${label}-${index}`} className="rounded-2xl border bg-secondary/35 p-4">
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <Icon className="size-3.5 text-primary" />
                  {label}
                </div>
                <p className="mt-2 text-sm font-medium">{piece.item}</p>
                <p className="mt-1 text-[11px] leading-4 text-muted-foreground">{piece.reason}</p>
              </div>
            ),
        )}
      </div>
      <details className="mt-4 rounded-xl bg-secondary/35 px-4 py-3 text-xs">
        <summary className="flex cursor-pointer items-center justify-between font-medium">
          {t.insights.whyOutfit}
          <ChevronDown className="size-3.5" />
        </summary>
        <p className="mt-3 leading-5 text-muted-foreground">{outfit.explanation}</p>
      </details>
    </section>
  );
}

export function SmartDayPlanner({ items }: { items: Recommendations["dayPlanner"] }) {
  const { t } = useI18n();
  return (
    <section className="glass-card h-full p-5 sm:p-6" aria-labelledby="planner-title">
      <p className="section-kicker">{t.insights.plannerKicker}</p>
      <h2 id="planner-title" className="mt-1.5 text-lg font-medium tracking-tight">
        {t.insights.plannerTitle}
      </h2>
      <ol className="mt-6 space-y-0">
        {items.map((item, index) => {
          const Icon = plannerIcons[item.icon] ?? Sparkles;
          return (
            <li
              key={`${item.startTime}-${item.activity}`}
              className="relative flex gap-4 pb-6 last:pb-0"
            >
              <div className="relative flex flex-col items-center">
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-xl border bg-secondary",
                    item.best && "border-mint/30 bg-mint/10 text-mint",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                {index < items.length - 1 && <span className="w-px flex-1 bg-border" />}
              </div>
              <div className="min-w-0 flex-1 pb-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-xs font-medium text-primary">
                    {item.startTime}–{item.endTime}
                  </span>
                  {item.best && (
                    <span className="rounded-full bg-mint/10 px-2 py-0.5 text-[10px] text-mint">
                      {t.insights.bestOutdoor}
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 text-sm font-medium">{item.activity}</h3>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.reason}</p>
                <p className="mt-1.5 text-[10px] text-muted-foreground">
                  {t.labels.environment[item.environment]} · {t.labels.period[item.period]}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function PackingChecklist({
  items,
  checked,
  onToggle,
  onReset,
}: {
  items: Recommendations["packingChecklist"];
  checked: string[];
  onToggle: (item: string) => void;
  onReset: () => void;
}) {
  const { t } = useI18n();
  const packed = items.filter((item) => checked.includes(item.item)).length;
  return (
    <section className="glass-card h-full p-5 sm:p-6" aria-labelledby="packing-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="section-kicker">{t.insights.packingKicker}</p>
          <h2 id="packing-title" className="mt-1.5 text-lg font-medium tracking-tight">
            {t.insights.packingTitle}
          </h2>
        </div>
        <Backpack className="size-5 text-muted-foreground" />
      </div>
      {items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-mint/15 bg-mint/5 p-5 text-sm leading-6 text-muted-foreground">
          <Check className="mb-3 size-5 text-mint" />
          {t.insights.noPacking}
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-mint transition-all"
                style={{ width: `${items.length ? (packed / items.length) * 100 : 0}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              {interpolate(t.insights.packed, { packed, total: items.length })}
            </span>
          </div>
          <ul className="mt-4 space-y-2">
            {items.map((item) => {
              const Icon = packingIcons[item.icon] ?? Backpack;
              const isChecked = checked.includes(item.item);
              return (
                <li key={item.item}>
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors hover:bg-accent/40",
                      isChecked && "bg-mint/5",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggle(item.item)}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--mint)]"
                    />
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block text-sm",
                          isChecked && "text-muted-foreground line-through",
                        )}
                      >
                        {item.item}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
                        {item.reason}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          <ButtonReset onClick={onReset} />
        </>
      )}
    </section>
  );
}

function ButtonReset({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      {t.insights.reset}
    </button>
  );
}

export function WeatherPrecautions({ items }: { items: Recommendations["precautions"] }) {
  const { t } = useI18n();
  return (
    <section className="glass-card h-full p-5 sm:p-6" aria-labelledby="precautions-title">
      <p className="section-kicker">{t.insights.precautionsKicker}</p>
      <h2 id="precautions-title" className="mt-1.5 text-lg font-medium tracking-tight">
        {t.insights.precautionsTitle}
      </h2>
      {items.length === 0 ? (
        <div className="mt-5 flex gap-3 rounded-2xl bg-mint/5 p-4">
          <Shield className="size-5 shrink-0 text-mint" />
          <p className="text-sm leading-6 text-muted-foreground">{t.insights.noPrecautions}</p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {items.map((item) => {
            const Icon = precautionIcons[item.icon] ?? Shield;
            return (
              <li key={item.title} className="flex gap-3 rounded-2xl border bg-secondary/30 p-4">
                <Icon
                  className={cn(
                    "mt-0.5 size-4 shrink-0",
                    item.severity === "important" ? "text-warm" : "text-primary",
                  )}
                />
                <div>
                  <h3 className="text-sm font-medium">{item.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-4 text-[10px] leading-4 text-muted-foreground">
        {t.insights.precautionsNote}
      </p>
    </section>
  );
}

export function InsightsLoading() {
  const { t } = useI18n();
  return (
    <div className="glass-card p-6" role="status">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Sparkles className="size-4 animate-pulse text-primary" />
        {t.insights.loading}
      </div>
      <div className="skeleton mt-6 h-5 w-full" />
      <div className="skeleton mt-3 h-5 w-4/5" />
      <div className="skeleton mt-3 h-5 w-2/3" />
    </div>
  );
}

export function InsightsError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div
      className="glass-card flex h-full min-h-48 flex-col items-start justify-center p-6"
      role="alert"
    >
      <Sparkles className="size-5 text-muted-foreground" />
      <p className="mt-4 text-sm font-medium">{t.insights.errorTitle}</p>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-accent"
      >
        {t.insights.retry}
      </button>
    </div>
  );
}
