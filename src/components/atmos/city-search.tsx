import { useEffect, useId, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, MapPin, Search } from "lucide-react";
import { searchCities } from "@/lib/atmos.functions";
import type { LocationResult } from "@/lib/atmos";
import { countryName } from "@/lib/weather-display";
import { useI18n } from "@/lib/i18n";

export function CitySearch({
  onSelect,
  autoFocus = false,
  large = false,
}: {
  onSelect: (location: LocationResult) => void;
  autoFocus?: boolean;
  large?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocationResult[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);
  const skipSearch = useRef(false);
  const listId = useId();
  const search = useServerFn(searchCities);
  const { language, t } = useI18n();
  const mutation = useMutation({
    mutationFn: (value: string) => search({ data: { query: value, language } }),
  });
  const { mutate, isPending } = mutation;

  useEffect(() => {
    if (skipSearch.current) {
      skipSearch.current = false;
      return;
    }
    const value = query.trim();
    const id = ++requestId.current;
    setError("");
    if (value.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }
    const timer = window.setTimeout(() => {
      mutate(value, {
        onSuccess: (cities) => {
          if (requestId.current !== id) return;
          setResults(cities);
          setOpen(true);
        },
        onError: (reason) => {
          if (requestId.current !== id) return;
          setError(reason instanceof Error ? reason.message : t.city.unavailable);
          setOpen(true);
        },
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [query, mutate, language, t.city.unavailable]);

  function choose(location: LocationResult) {
    skipSearch.current = true;
    setQuery(location.name);
    setOpen(false);
    setResults([]);
    onSelect(location);
  }

  return (
    <div className="relative w-full">
      <label htmlFor={`${listId}-input`} className="sr-only">
        {t.city.label}
      </label>
      <div
        className={`flex items-center gap-3 rounded-2xl border bg-card/70 px-4 shadow-sm transition-colors focus-within:border-primary/50 focus-within:ring-3 focus-within:ring-primary/10 ${large ? "h-14" : "h-11"}`}
      >
        {isPending ? (
          <LoaderCircle className="size-4 shrink-0 animate-spin text-primary" aria-hidden="true" />
        ) : (
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <input
          id={`${listId}-input`}
          value={query}
          autoFocus={autoFocus}
          onChange={(event) => {
            skipSearch.current = false;
            setQuery(event.target.value);
          }}
          onFocus={() => {
            if (results.length > 0 || error) setOpen(true);
          }}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          placeholder={t.city.placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground/70"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
        />
        {query && (
          <kbd className="hidden rounded-md border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground sm:block">
            {t.city.keyHint}
          </kbd>
        )}
      </div>
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={t.city.listLabel}
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-2xl border bg-popover p-1.5 shadow-2xl"
        >
          {results.length > 0
            ? results.map((city) => (
                <button
                  type="button"
                  role="option"
                  aria-selected="false"
                  key={city.id}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(city)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-hidden"
                >
                  <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{city.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {[city.region, countryName(city.country, language)]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </span>
                </button>
              ))
            : !isPending && (
                <p className="px-3 py-4 text-sm text-muted-foreground">
                  {error || t.city.notFound}
                </p>
              )}
        </div>
      )}
    </div>
  );
}
