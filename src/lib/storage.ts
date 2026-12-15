import { z } from "zod";
import {
  acceptedQuestSchema,
  languageSchema,
  locationSchema,
  preferencesSchema,
  questHistorySchema,
  type AcceptedQuestState,
  type Language,
  type LocationResult,
  type PackingState,
  type Preferences,
  type QuestHistoryRecord,
  type Theme,
} from "./atmos";

export const STORAGE_KEYS = {
  preferences: "atmos:v1:preferences",
  theme: "atmos:v1:theme",
  language: "atmos:v1:language",
  location: "atmos:v1:last-location",
  packing: "atmos:v1:packing-checklists",
  accepted: "atmos:v1:accepted-quests",
  history: "atmos:v1:quest-history",
} as const;

function read<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const localStore = {
  preferences: () =>
    read(STORAGE_KEYS.preferences, preferencesSchema, {
      profile: "everyday",
      sensitivity: "neutral",
      interests: [],
    } as Preferences),
  location: () =>
    read<LocationResult | null>(STORAGE_KEYS.location, locationSchema.nullable(), null),
  theme: () => read<Theme>(STORAGE_KEYS.theme, z.enum(["dark", "light", "system"]), "dark"),
  language: () => read<Language>(STORAGE_KEYS.language, languageSchema, "en"),
  packing: () =>
    read<PackingState>(STORAGE_KEYS.packing, z.record(z.string(), z.array(z.string().max(80))), {}),
  accepted: () =>
    read<AcceptedQuestState>(STORAGE_KEYS.accepted, z.record(z.string(), acceptedQuestSchema), {}),
  history: () =>
    read<QuestHistoryRecord[]>(STORAGE_KEYS.history, z.array(questHistorySchema).max(100), []),
  savePreferences: (value: Preferences) => write(STORAGE_KEYS.preferences, value),
  saveLocation: (value: LocationResult) => write(STORAGE_KEYS.location, value),
  saveTheme: (value: Theme) => write(STORAGE_KEYS.theme, value),
  saveLanguage: (value: Language) => write(STORAGE_KEYS.language, value),
  savePacking: (value: PackingState) => write(STORAGE_KEYS.packing, value),
  saveAccepted: (value: AcceptedQuestState) => write(STORAGE_KEYS.accepted, value),
  saveHistory: (value: QuestHistoryRecord[]) => write(STORAGE_KEYS.history, value.slice(-100)),
};
