import { useEffect, useState } from "react";
import {
  Bike,
  BriefcaseBusiness,
  Check,
  Compass,
  Palette,
  RotateCcw,
  UserRound,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  defaultPreferences,
  interestSchema,
  profileSchema,
  type Preferences,
  type Profile,
} from "@/lib/atmos";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

const profileIcons = {
  everyday: Compass,
  athlete: Bike,
  traveler: UserRound,
  professional: BriefcaseBusiness,
  creative: Palette,
};

export function PreferencesDialog({
  open,
  onOpenChange,
  preferences,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preferences: Preferences;
  onSave: (preferences: Preferences) => void;
}) {
  const [draft, setDraft] = useState(preferences);
  const { t } = useI18n();
  useEffect(() => {
    if (open) setDraft(preferences);
  }, [open, preferences]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="thin-scroll max-h-[90vh] max-w-2xl overflow-y-auto rounded-3xl p-5 sm:p-7">
        <DialogHeader>
          <DialogTitle className="text-2xl tracking-tight">{t.preferences.title}</DialogTitle>
          <DialogDescription>{t.preferences.description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-7 py-2">
          <fieldset>
            <legend className="mb-3 text-sm font-medium">{t.preferences.lifestyle}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {profileSchema.options.map((profile: Profile) => {
                const Icon = profileIcons[profile];
                const selected = draft.profile === profile;
                return (
                  <button
                    key={profile}
                    type="button"
                    onClick={() => setDraft((current) => ({ ...current, profile }))}
                    aria-pressed={selected}
                    className={cn(
                      "relative flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors hover:bg-accent/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      selected && "border-primary/40 bg-primary/10",
                    )}
                  >
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>
                      <span className="block text-sm font-medium">
                        {t.labels.profiles[profile].title}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                        {t.labels.profiles[profile].description}
                      </span>
                    </span>
                    {selected && <Check className="absolute right-3 top-3 size-3.5 text-primary" />}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-sm font-medium">{t.preferences.temperature}</legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "cold", label: t.preferences.cold },
                  { id: "neutral", label: t.preferences.neutral },
                  { id: "hot", label: t.preferences.hot },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDraft((current) => ({ ...current, sensitivity: option.id }))}
                  aria-pressed={draft.sensitivity === option.id}
                  className={cn(
                    "min-h-11 rounded-xl border px-2 text-xs font-medium transition-colors hover:bg-accent sm:text-sm",
                    draft.sensitivity === option.id &&
                      "border-primary/40 bg-primary/10 text-primary",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1 text-sm font-medium">{t.preferences.interestsTitle}</legend>
            <p className="mb-3 text-xs text-muted-foreground">
              {t.preferences.interestsDescription}
            </p>
            <div className="flex flex-wrap gap-2">
              {interestSchema.options.map((interest) => {
                const selected = draft.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        interests: selected
                          ? current.interests.filter((item) => item !== interest)
                          : [...current.interests, interest],
                      }))
                    }
                    className={cn(
                      "min-h-9 rounded-full border px-3.5 text-xs transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      selected && "border-primary/40 bg-primary/10 text-primary",
                    )}
                  >
                    {t.labels.interests[interest]}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
        <DialogFooter className="items-center gap-2 border-t pt-5 sm:justify-between">
          <Button variant="ghost" onClick={() => setDraft(defaultPreferences)}>
            <RotateCcw /> {t.preferences.reset}
          </Button>
          <Button
            className="rounded-xl"
            onClick={() => {
              onSave(draft);
              onOpenChange(false);
            }}
          >
            {t.preferences.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
