import {
  BookOpen,
  Brain,
  Camera,
  Check,
  Clock3,
  Coffee,
  Compass,
  Footprints,
  Leaf,
  LoaderCircle,
  MapPin,
  Mountain,
  Music,
  PenLine,
  Shuffle,
  Sparkles,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { AcceptedQuest, SideQuest } from "@/lib/atmos";
import { Button } from "@/components/ui/button";
import { canCompleteQuest } from "@/lib/quest";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  compass: Compass,
  sparkles: Sparkles,
  mountain: Mountain,
  book: BookOpen,
  camera: Camera,
  music: Music,
  coffee: Coffee,
  leaf: Leaf,
  pen: PenLine,
  footprints: Footprints,
  brain: Brain,
  utensils: Utensils,
};

export function SideQuestCard({
  quest,
  accepted,
  selectedDate,
  cityToday,
  loading,
  error,
  weatherAdvisory,
  onAccept,
  onComplete,
  onRegenerate,
}: {
  quest: SideQuest | null;
  accepted?: AcceptedQuest;
  selectedDate: string;
  cityToday: string;
  loading: boolean;
  error: string;
  weatherAdvisory: boolean;
  onAccept: () => void;
  onComplete: () => void;
  onRegenerate: () => void;
}) {
  const completed = accepted?.status === "completed";
  const canComplete = canCompleteQuest(selectedDate, cityToday, completed);
  const Icon = quest ? (icons[quest.icon] ?? Compass) : Compass;
  return (
    <section className="glass-card quest-card h-full p-5 sm:p-7" aria-labelledby="quest-title">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="section-kicker text-sunlight">Your daily side quest</p>
          <p className="mt-1.5 text-sm text-muted-foreground">Make today a little less ordinary.</p>
        </div>
        <div className="grid size-12 shrink-0 place-items-center rounded-2xl border border-sunlight/20 bg-sunlight/10 text-sunlight">
          <Icon className="size-6" />
        </div>
      </div>
      {loading && !quest ? (
        <div className="py-8" role="status">
          <p className="text-sm text-muted-foreground">Finding a little adventure for you…</p>
          <div className="skeleton mt-5 h-8 w-2/3" />
          <div className="skeleton mt-4 h-4 w-full" />
          <div className="skeleton mt-2 h-4 w-4/5" />
        </div>
      ) : quest ? (
        <div className="mt-6">
          {completed && (
            <div className="quest-complete mb-4 inline-flex items-center gap-2 rounded-full bg-mint/10 px-3 py-1.5 text-xs font-medium text-mint">
              <Check className="size-3.5" /> Adventure complete
            </div>
          )}
          <h2
            id="quest-title"
            className="balance text-3xl font-medium leading-tight tracking-[-0.04em] sm:text-4xl"
          >
            {quest.title}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {quest.description}
          </p>
          <div className="mt-5 rounded-2xl border bg-background/25 p-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Why it fits today
            </p>
            <p className="mt-2 text-xs leading-5 text-foreground/80">{quest.reason}</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5 text-primary" />
              {quest.recommendedWindow.startTime}–{quest.recommendedWindow.endTime} ·{" "}
              {quest.durationMinutes} min
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-primary" />
              <span className="capitalize">{quest.environment}</span>
            </span>
            <span className="capitalize">
              {quest.cost === "low" ? "Low cost" : quest.cost} · {quest.category}
            </span>
          </div>
          {weatherAdvisory && accepted?.status === "accepted" && (
            <p className="mt-4 rounded-xl border border-sunlight/20 bg-sunlight/5 p-3 text-xs leading-5 text-sunlight">
              The updated forecast looks less suitable for this outdoor quest. Use Surprise Me to
              replace it with a better fit.
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive"
            >
              {error}
            </p>
          )}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            {!completed && (
              <Button
                className="rounded-xl"
                disabled={loading || (accepted?.status === "accepted" && !canComplete)}
                onClick={accepted ? onComplete : onAccept}
              >
                {accepted ? (
                  <>
                    <Check />
                    {canComplete
                      ? "Mark as completed"
                      : selectedDate > cityToday
                        ? "Available on the selected day"
                        : "Completion day has passed"}
                  </>
                ) : (
                  <>
                    <Compass />
                    Accept quest
                  </>
                )}
              </Button>
            )}
            {completed && (
              <div className="flex min-h-9 items-center text-sm text-muted-foreground">
                Today was a little less ordinary.
              </div>
            )}
            <Button
              variant="ghost"
              className="rounded-xl"
              disabled={loading || completed}
              onClick={onRegenerate}
            >
              {loading ? <LoaderCircle className="animate-spin" /> : <Shuffle />} Surprise Me
            </Button>
          </div>
        </div>
      ) : (
        <div className="py-8">
          <p className="text-sm text-muted-foreground">
            Your personalized side quest will appear with the AI recommendations.
          </p>
          {error && (
            <p role="alert" className="mt-4 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
