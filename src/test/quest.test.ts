import { describe, expect, it } from "vitest";
import type { QuestHistoryRecord } from "@/lib/atmos";
import { calculateQuestStats, canCompleteQuest, hasDuplicateCompletion } from "@/lib/quest";

function record(date: string, id = date): QuestHistoryRecord {
  return {
    id,
    title: `Quest ${id}`,
    category: "exploration",
    city: "Zagreb",
    country: "HR",
    locationId: "loc",
    selectedDate: date,
    completedAt: `${date}T12:00:00.000Z`,
    durationMinutes: 30,
    environment: "outdoor",
    status: "completed",
  };
}

describe("quest completion and streaks", () => {
  it("prevents completion before the selected city's local date", () => {
    expect(canCompleteQuest("2026-12-16", "2026-12-15", false)).toBe(false);
    expect(canCompleteQuest("2026-12-15", "2026-12-15", false)).toBe(true);
  });

  it("prevents duplicate completion", () => {
    expect(hasDuplicateCompletion([record("2026-12-15", "same")], "same")).toBe(true);
    expect(canCompleteQuest("2026-12-15", "2026-12-15", true)).toBe(false);
  });

  it("counts distinct consecutive dates, not raw quest totals", () => {
    const history = [
      record("2026-12-13"),
      record("2026-12-14", "a"),
      record("2026-12-14", "b"),
      record("2026-12-15"),
    ];
    expect(calculateQuestStats(history, "2026-12-15").current).toBe(3);
    expect(calculateQuestStats(history, "2026-12-15").total).toBe(4);
  });

  it("preserves yesterday's streak through today and resets after a missed day", () => {
    const history = [record("2026-12-13"), record("2026-12-14")];
    expect(calculateQuestStats(history, "2026-12-15").current).toBe(2);
    expect(calculateQuestStats(history, "2026-12-16").current).toBe(0);
  });

  it("calculates longest streak independently from the current streak", () => {
    const history = [
      record("2026-12-01"),
      record("2026-12-02"),
      record("2026-12-03"),
      record("2026-12-10"),
    ];
    const stats = calculateQuestStats(history, "2026-12-15");
    expect(stats.longest).toBe(3);
    expect(stats.current).toBe(0);
    expect(stats.achievements.find((item) => item.id === "three")?.unlocked).toBe(true);
  });
});
