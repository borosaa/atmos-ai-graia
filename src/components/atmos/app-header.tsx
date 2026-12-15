import { useEffect, useState } from "react";
import { CloudSun, Moon, Settings2, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Theme } from "@/lib/atmos";

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary shadow-sm">
        <CloudSun className="size-5" strokeWidth={1.8} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <div className="text-lg font-semibold tracking-[-0.04em]">
          Atmos <span className="text-primary">AI</span>
        </div>
        <p className="hidden text-[11px] text-muted-foreground sm:block">
          Your day, intelligently planned.
        </p>
      </div>
    </div>
  );
}

export function AppHeader({
  theme,
  onToggleTheme,
  onOpenPreferences,
}: {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenPreferences: () => void;
}) {
  const [date, setDate] = useState("");
  useEffect(() => {
    setDate(
      new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(
        new Date(),
      ),
    );
  }, []);
  return (
    <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <Brand />
      <div className="flex items-center gap-2 sm:gap-4">
        <p className="hidden text-sm text-muted-foreground md:block">{date}</p>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
          <Button variant="outline" className="rounded-full" onClick={onOpenPreferences}>
            <Settings2 /> <span className="hidden sm:inline">Preferences</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
