import { beforeEach, describe, expect, it } from "vitest";
import { localStore, STORAGE_KEYS } from "@/lib/storage";
import { defaultPreferences } from "@/lib/atmos";

describe("local storage recovery", () => {
  beforeEach(() => window.localStorage.clear());

  it("falls back safely for corrupted JSON", () => {
    window.localStorage.setItem(STORAGE_KEYS.preferences, "not-json");
    expect(localStore.preferences()).toEqual(defaultPreferences);
  });

  it("rejects unsupported persisted preference values", () => {
    window.localStorage.setItem(
      STORAGE_KEYS.preferences,
      JSON.stringify({ profile: "unknown", sensitivity: "neutral", interests: [] }),
    );
    expect(localStore.preferences()).toEqual(defaultPreferences);
  });

  it("defaults to English and remembers the selected language", () => {
    expect(localStore.language()).toBe("en");
    localStore.saveLanguage("hr");
    expect(localStore.language()).toBe("hr");
  });

  it("rejects an unsupported saved language", () => {
    window.localStorage.setItem(STORAGE_KEYS.language, JSON.stringify("de"));
    expect(localStore.language()).toBe("en");
  });

  it("keeps accepted quest data separate from quest history", () => {
    expect(STORAGE_KEYS.accepted).not.toBe(STORAGE_KEYS.history);
    expect(localStore.history()).toEqual([]);
    expect(localStore.accepted()).toEqual({});
  });
});
