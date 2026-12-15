import { describe, expect, it } from "vitest";
import { TTLCache } from "@/lib/cache";
import { recommendationsSchema, sideQuestSchema } from "@/lib/atmos";

const quest = {
  title: "The Offline Hour",
  description:
    "Explore a street you have never visited and notice small details without using your phone.",
  reason: "The available midday forecast is dry and comfortable.",
  recommendedWindow: { startTime: "12:00", endTime: "15:00" },
  durationMinutes: 60,
  environment: "outdoor",
  cost: "free",
  category: "exploration",
  icon: "compass",
};

describe("bounded cache", () => {
  it("returns a hit and expires entries", () => {
    let now = 0;
    const cache = new TTLCache<string>(100, 2, () => now);
    cache.set("a", "value");
    expect(cache.get("a")).toBe("value");
    now = 101;
    expect(cache.get("a")).toBeUndefined();
  });

  it("evicts the oldest entry beyond its maximum size", () => {
    const cache = new TTLCache<string>(1000, 2, () => 0);
    cache.set("a", "1");
    cache.set("b", "2");
    cache.set("c", "3");
    expect(cache.get("a")).toBeUndefined();
    expect(cache.size).toBe(2);
  });
});

describe("structured AI response validation", () => {
  it("accepts a valid quest", () => {
    expect(sideQuestSchema.parse(quest).title).toBe("The Offline Hour");
  });

  it("rejects invalid durations, icons and time formats", () => {
    expect(sideQuestSchema.safeParse({ ...quest, durationMinutes: 0 }).success).toBe(false);
    expect(sideQuestSchema.safeParse({ ...quest, icon: "rocket" }).success).toBe(false);
    expect(
      sideQuestSchema.safeParse({
        ...quest,
        recommendedWindow: { startTime: "noon", endTime: "15:00" },
      }).success,
    ).toBe(false);
  });

  it("rejects an incomplete full recommendation payload", () => {
    expect(recommendationsSchema.safeParse({ sideQuest: quest }).success).toBe(false);
  });
});
