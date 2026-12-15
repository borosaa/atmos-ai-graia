import { useEffect, useState } from "react";
import { CloudSun, Moon, Settings2, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Theme } from "@/lib/atmos";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Brand() {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary shadow-sm">
        <CloudSun className="size-5" strokeWidth={1.8} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <div className="text-lg font-semibold tracking-[-0.04em]">
          Atmos <span className="text-primary">AI</span>
        </div>
        <p className="hidden text-[11px] text-muted-foreground sm:block">{t.brand.tagline}</p>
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
  const { language, setLanguage, t } = useI18n();
  useEffect(() => {
    setDate(
      new Intl.DateTimeFormat(language, { weekday: "long", month: "long", day: "numeric" }).format(
        new Date(),
      ),
    );
  }, [language]);
  return (
    <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <Brand />
      <div className="flex items-center gap-2 sm:gap-4">
        <p className="hidden text-sm text-muted-foreground md:block">{date}</p>
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label={t.header.language}
            className="flex items-center rounded-full border bg-card/60 p-0.5"
          >
            {(["en", "hr"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-label={option === "en" ? t.header.english : t.header.croatian}
                aria-pressed={language === option}
                onClick={() => setLanguage(option)}
                className={cn(
                  "min-h-8 rounded-full px-2.5 text-[11px] font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                  language === option
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? t.header.switchLight : t.header.switchDark}
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
          <Button variant="outline" className="rounded-full" onClick={onOpenPreferences}>
            <Settings2 /> <span className="hidden sm:inline">{t.header.preferences}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
