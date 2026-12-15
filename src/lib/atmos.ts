import { z } from "zod";

export const profileSchema = z.enum([
  "everyday",
  "athlete",
  "traveler",
  "professional",
  "creative",
]);
export const sensitivitySchema = z.enum(["cold", "neutral", "hot"]);
export const interestSchema = z.enum([
  "fitness",
  "nature",
  "photography",
  "creativity",
  "food",
  "reading",
  "music",
  "mindfulness",
  "social",
  "exploring",
  "cooking",
  "learning",
]);

export const preferencesSchema = z.object({
  profile: profileSchema,
  sensitivity: sensitivitySchema,
  interests: z.array(interestSchema).max(12),
});
export type Preferences = z.infer<typeof preferencesSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Sensitivity = z.infer<typeof sensitivitySchema>;
export type Interest = z.infer<typeof interestSchema>;

export const defaultPreferences: Preferences = {
  profile: "everyday",
  sensitivity: "neutral",
  interests: [],
};

export const locationSchema = z.object({
  id: z.string().min(3).max(100),
  name: z.string().min(1).max(120),
  country: z.string().length(2),
  region: z.string().max(120).nullable(),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});
export type LocationResult = z.infer<typeof locationSchema>;

export const weatherInputSchema = z.object({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  locationName: z.string().trim().min(1).max(120),
  country: z.string().length(2),
  region: z.string().max(120).nullable().default(null),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  sensitivity: sensitivitySchema.default("neutral"),
});
export type WeatherInput = z.infer<typeof weatherInputSchema>;

export const recommendationInputSchema = weatherInputSchema.extend({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  profile: profileSchema,
  interests: z.array(interestSchema).max(12),
  recentQuestTitles: z.array(z.string().trim().min(1).max(100)).max(8).default([]),
});
export type RecommendationInput = z.infer<typeof recommendationInputSchema>;

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const windowSchema = z.object({ startTime: timeSchema, endTime: timeSchema });
const questCategorySchema = z.enum([
  "adventure",
  "exploration",
  "creativity",
  "mindfulness",
  "social",
  "wellness",
  "cozy",
  "discovery",
  "learning",
  "food",
]);
export const questIconSchema = z.enum([
  "compass",
  "sparkles",
  "mountain",
  "book",
  "camera",
  "music",
  "coffee",
  "leaf",
  "pen",
  "footprints",
  "brain",
  "utensils",
]);

export const sideQuestSchema = z.object({
  title: z.string().trim().min(3).max(90),
  description: z.string().trim().min(20).max(500),
  reason: z.string().trim().min(10).max(350),
  recommendedWindow: windowSchema,
  durationMinutes: z.number().int().min(10).max(180),
  environment: z.enum(["indoor", "outdoor"]),
  cost: z.enum(["free", "low", "moderate"]),
  category: questCategorySchema,
  icon: questIconSchema,
});
export type SideQuest = z.infer<typeof sideQuestSchema>;

const plannerItemSchema = z.object({
  period: z.enum(["morning", "midday", "afternoon", "evening"]),
  startTime: timeSchema,
  endTime: timeSchema,
  activity: z.string().trim().min(3).max(100),
  reason: z.string().trim().min(10).max(280),
  environment: z.enum(["indoor", "outdoor"]),
  icon: z.enum([
    "footprints",
    "coffee",
    "book",
    "dumbbell",
    "camera",
    "briefcase",
    "sparkles",
    "utensils",
  ]),
  best: z.boolean().default(false),
});

const outfitPieceSchema = z.object({
  item: z.string().trim().min(2).max(100),
  reason: z.string().trim().min(5).max(220),
});

export const recommendationsSchema = z.object({
  dailyBriefing: z.string().trim().min(30).max(650),
  outfit: z.object({
    upperBody: outfitPieceSchema,
    lowerBody: outfitPieceSchema,
    outerwear: outfitPieceSchema.nullable(),
    footwear: outfitPieceSchema,
    accessories: z.array(outfitPieceSchema).max(3),
    explanation: z.string().trim().min(10).max(400),
  }),
  dayPlanner: z.array(plannerItemSchema).min(1).max(4),
  packingChecklist: z
    .array(
      z.object({
        item: z.string().trim().min(2).max(80),
        reason: z.string().trim().min(5).max(220),
        icon: z.enum([
          "umbrella",
          "droplets",
          "sun",
          "glasses",
          "shirt",
          "wind",
          "backpack",
          "snowflake",
        ]),
      }),
    )
    .max(7),
  precautions: z
    .array(
      z.object({
        title: z.string().trim().min(3).max(100),
        description: z.string().trim().min(10).max(280),
        severity: z.enum(["info", "caution", "important"]),
        icon: z.enum(["umbrella", "wind", "thermometer", "snowflake", "cloud-lightning", "shield"]),
      }),
    )
    .max(4),
  sideQuest: sideQuestSchema,
});
export type Recommendations = z.infer<typeof recommendationsSchema>;

export const acceptedQuestSchema = z.object({
  quest: sideQuestSchema,
  status: z.enum(["accepted", "completed"]),
  acceptedAt: z.string(),
  completedAt: z.string().nullable(),
});
export type AcceptedQuest = z.infer<typeof acceptedQuestSchema>;

export const questHistorySchema = z.object({
  id: z.string().min(3).max(160),
  title: z.string().min(3).max(90),
  category: questCategorySchema,
  city: z.string().min(1).max(120),
  country: z.string().length(2),
  locationId: z.string().min(3).max(100),
  selectedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  completedAt: z.string(),
  durationMinutes: z.number().int().min(10).max(180),
  environment: z.enum(["indoor", "outdoor"]),
  status: z.literal("completed"),
});
export type QuestHistoryRecord = z.infer<typeof questHistorySchema>;

export type Theme = "dark" | "light" | "system";

export interface ForecastInterval {
  dt: number;
  localDate: string;
  localTime: string;
  localHour: number;
  temperature: number;
  feelsLike: number;
  condition: string;
  description: string;
  weatherId: number;
  icon: string;
  isNight: boolean;
  humidity: number | null;
  windSpeed: number | null;
  windDirection: number | null;
  precipitationProbability: number | null;
  cloudCoverage: number | null;
  pressure: number | null;
  rainVolume: number | null;
  snowVolume: number | null;
  score: number;
}

export interface ForecastDay {
  date: string;
  minTemp: number;
  maxTemp: number;
  maxPrecipitation: number | null;
  condition: string;
  icon: string;
  representativeDt: number;
  partial: boolean;
  intervalCount: number;
}

export interface OutdoorScore {
  score: number;
  category: string;
  explanation: string;
  factors: string[];
  bestWindow: { startTime: string; endTime: string; score: number } | null;
  usedTimes: string[];
}

export interface WeatherResponse {
  location: LocationResult;
  timezoneOffset: number;
  fetchedAt: string;
  selectedDate: string;
  intervals: ForecastInterval[];
  days: ForecastDay[];
  daily: {
    minTemp: number;
    maxTemp: number;
    representative: ForecastInterval;
    partial: boolean;
    coverageLabel: string;
  };
  outdoorScore: OutdoorScore;
}

export type PackingState = Record<string, string[]>;
export type AcceptedQuestState = Record<string, AcceptedQuest>;

export function dayStorageKey(locationId: string, date: string) {
  return `${locationId}:${date}`;
}

export const profileLabels: Record<Profile, { title: string; description: string }> = {
  everyday: { title: "Everyday Explorer", description: "Practical plans and small discoveries" },
  athlete: { title: "Athlete", description: "Training, movement and recovery" },
  traveler: { title: "Traveler", description: "Sightseeing and flexible exploring" },
  professional: { title: "Professional", description: "Commutes, office layers and lunch breaks" },
  creative: { title: "Cozy & Creative", description: "Making, noticing and slowing down" },
};

export const interestLabels: Record<Interest, string> = {
  fitness: "Fitness",
  nature: "Nature",
  photography: "Photography",
  creativity: "Creativity",
  food: "Food & coffee",
  reading: "Reading",
  music: "Music",
  mindfulness: "Mindfulness",
  social: "Social activities",
  exploring: "Exploring new places",
  cooking: "Cooking",
  learning: "Learning new things",
};
