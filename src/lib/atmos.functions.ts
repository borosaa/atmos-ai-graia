import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { languageSchema, recommendationInputSchema, weatherInputSchema } from "./atmos";

export const getIntegrationStatus = createServerFn({ method: "GET" }).handler(async () => {
  return {
    weatherConfigured: Boolean(process.env["OPENWEATHERMAP_API_KEY"]),
    aiConfigured: Boolean(process.env["GROQ_API_KEY"]),
  };
});

export const searchCities = createServerFn({ method: "GET" })
  .inputValidator((value) =>
    z
      .object({
        query: z.string().trim().min(2).max(100),
        language: languageSchema.default("en"),
      })
      .parse(value),
  )
  .handler(async ({ data }) => {
    const { searchLocations } = await import("./weather.server");
    return searchLocations(data.query, data.language);
  });

export const getWeather = createServerFn({ method: "GET" })
  .inputValidator((value) => weatherInputSchema.parse(value))
  .handler(async ({ data }) => {
    const { loadWeather } = await import("./weather.server");
    return loadWeather(data);
  });

export const getRecommendations = createServerFn({ method: "POST" })
  .inputValidator((value) => recommendationInputSchema.parse(value))
  .handler(async ({ data }) => {
    const { generateRecommendations } = await import("./weather.server");
    return generateRecommendations(data);
  });

export const regenerateQuest = createServerFn({ method: "POST" })
  .inputValidator((value) => recommendationInputSchema.parse(value))
  .handler(async ({ data }) => {
    const { regenerateSideQuest } = await import("./weather.server");
    return regenerateSideQuest(data);
  });
