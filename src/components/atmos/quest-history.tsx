import { useState } from "react";
import {
  Award,
  Check,
  Compass,
  Flame,
  History,
  LockKeyhole,
  Mountain,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { QuestHistoryRecord } from "@/lib/atmos";
import { calculateQuestStats } from "@/lib/quest";
import { formatForecastDate } from "@/lib/format";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { interpolate, useI18n } from "@/lib/i18n";

const achievementIcons = { first: Compass, three: Flame, week: Award, month: Mountain };

export function QuestHistory({
  history,
  today,
  onClear,
}: {
  history: QuestHistoryRecord[];
  today: string;
  onClear: () => void;
}) {
  const [open, setOpen] = useState(false);
  const { language, t } = useI18n();
  const stats = calculateQuestStats(history, today);
  return (
    <section className="glass-card p-5 sm:p-6" aria-labelledby="history-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-kicker">{t.history.kicker}</p>
          <h2 id="history-title" className="mt-1.5 text-lg font-medium tracking-tight">
            {t.history.title}
          </h2>
        </div>
        <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setOpen(true)}>
          <History /> {t.history.view}
        </Button>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-secondary/40 p-4">
          <Flame className="size-4 text-sunlight" />
          <p className="mt-3 text-2xl font-light">{stats.current}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{t.history.currentStreak}</p>
        </div>
        <div className="rounded-2xl bg-secondary/40 p-4">
          <Mountain className="size-4 text-primary" />
          <p className="mt-3 text-2xl font-light">{stats.longest}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{t.history.longestStreak}</p>
        </div>
        <div className="rounded-2xl bg-secondary/40 p-4">
          <Check className="size-4 text-mint" />
          <p className="mt-3 text-2xl font-light">{stats.total}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{t.history.completed}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {stats.achievements.map((achievement) => {
          const Icon =
            achievementIcons[achievement.id as keyof typeof achievementIcons] ?? Sparkles;
          const label =
            t.labels.achievements[achievement.id as keyof typeof t.labels.achievements] ??
            achievement;
          return (
            <div
              key={achievement.id}
              className={cn(
                "rounded-xl border p-3",
                achievement.unlocked ? "border-sunlight/20 bg-sunlight/5" : "opacity-55",
              )}
              title={label.description}
            >
              <div className="flex items-center gap-2">
                <Icon className="size-4 text-sunlight" />
                {!achievement.unlocked && (
                  <LockKeyhole className="ml-auto size-3 text-muted-foreground" />
                )}
              </div>
              <p className="mt-2 text-xs font-medium">{label.title}</p>
            </div>
          );
        })}
      </div>
      {history.length === 0 && (
        <p className="mt-4 text-xs text-muted-foreground">{t.history.empty}</p>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="thin-scroll max-h-[85vh] max-w-2xl overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle>{t.history.dialogTitle}</DialogTitle>
            <DialogDescription>{t.history.dialogDescription}</DialogDescription>
          </DialogHeader>
          {stats.recent && (
            <p className="text-xs text-muted-foreground">
              {interpolate(t.history.mostRecent, {
                title: stats.recent.title,
                date: formatForecastDate(stats.recent.selectedDate, undefined, language),
              })}
            </p>
          )}
          {history.length === 0 ? (
            <div className="py-12 text-center">
              <Compass className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-4 text-sm text-muted-foreground">{t.history.noCompleted}</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {[...history].reverse().map((item) => (
                <li key={item.id} className="rounded-2xl border bg-secondary/30 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-medium">{item.title}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.city}, {item.country} ·{" "}
                        {formatForecastDate(item.selectedDate, undefined, language)}
                      </p>
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        {t.labels.category[item.category]} ·{" "}
                        {t.labels.environment[item.environment]} · {item.durationMinutes} min
                      </p>
                    </div>
                    <Check className="size-4 shrink-0 text-mint" />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {history.length > 0 && (
            <Button
              variant="ghost"
              className="mt-2 text-destructive"
              onClick={() => {
                if (window.confirm(t.history.clearConfirm)) {
                  onClear();
                  setOpen(false);
                }
              }}
            >
              <Trash2 /> {t.history.clear}
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
