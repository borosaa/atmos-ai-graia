import type { QuestHistoryRecord } from "./atmos";

function previousDate(date: string) {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  parsed.setUTCDate(parsed.getUTCDate() - 1);
  return parsed.toISOString().slice(0, 10);
}

export function calculateQuestStats(history: QuestHistoryRecord[], today: string) {
  const dates = [
    ...new Set(
      history
        .filter((item) => item.status === "completed" && item.selectedDate <= today)
        .map((item) => item.selectedDate),
    ),
  ].sort();
  let longest = 0;
  let running = 0;
  let previous: string | null = null;
  for (const date of dates) {
    running = previous && previousDate(date) === previous ? running + 1 : 1;
    longest = Math.max(longest, running);
    previous = date;
  }

  let current = 0;
  const latest = dates.at(-1);
  if (latest === today || latest === previousDate(today)) {
    let cursor = latest;
    while (cursor && dates.includes(cursor)) {
      current += 1;
      cursor = previousDate(cursor);
    }
  }
  const recent = [...history].sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0] ?? null;
  return {
    current,
    longest,
    total: history.filter((item) => item.status === "completed").length,
    recent,
    achievements: [
      {
        id: "first",
        title: "First Adventure",
        description: "Complete your first side quest",
        unlocked: history.length >= 1,
      },
      {
        id: "three",
        title: "Three-Day Explorer",
        description: "Complete quests on three consecutive days",
        unlocked: longest >= 3,
      },
      {
        id: "week",
        title: "One Week of Wonder",
        description: "Complete quests on seven consecutive days",
        unlocked: longest >= 7,
      },
      {
        id: "month",
        title: "Thirty Days Less Ordinary",
        description: "Complete quests on thirty consecutive days",
        unlocked: longest >= 30,
      },
    ],
  };
}

export function canCompleteQuest(
  selectedDate: string,
  cityToday: string,
  alreadyCompleted: boolean,
) {
  return !alreadyCompleted && selectedDate === cityToday;
}

export function hasDuplicateCompletion(history: QuestHistoryRecord[], id: string) {
  return history.some((item) => item.id === id);
}
