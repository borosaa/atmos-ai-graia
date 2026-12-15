# Atmos AI — Personal Weather & Lifestyle Assistant

**Don't just check the weather. Make the most of it.**

Atmos AI turns OpenWeatherMap's rolling forecast into a practical, personalized day: concise AI briefing, outfit, outdoor comfort score, activity timeline, packing list, precautions, charts, and a creative **Daily Side Quest**. Personal data stays in the browser; there are no accounts and no database.

## Features

### Core

- Debounced OpenWeatherMap city geocoding with disambiguating region/country labels.
- Real five-day/three-hour forecast data, normalized and grouped by the destination's fixed provider timezone offset.
- Date choices derived only from available local forecast samples, including partial-day labels.
- One Groq request for the initial briefing, outfit, planner, checklist, precautions, and side quest.
- Independent weather and AI loading/error states; weather remains usable if Groq fails.

### Creative

- Five lifestyle profiles, temperature sensitivity, and optional interests.
- Deterministic Outdoor Suitability Score and best available outdoor window.
- Outfit recommendations, smart planner, interactive Recharts visualization, and packing checklist.
- Daily Side Quest with explicit Surprise Me regeneration, acceptance, completion, local history, streaks, and milestones.
- Dark/light themes, adaptive weather atmosphere, responsive layout, and reduced-motion support.
- English/Croatian interface with English as the default, persistent language choice, localized forecasts, and AI recommendations in the selected language.

### Engineering

- React 19, TypeScript, TanStack Start, Tailwind CSS v4, shadcn/ui, Zod, Lucide, and Recharts.
- Server-only provider credentials and fixed upstream endpoints.
- Runtime input/provider/AI validation and bounded in-memory caches.
- Vitest business-logic tests and GitHub Actions CI.

## Signature feature: Your Daily Side Quest

Atmos AI asks for one original, achievable micro-adventure suited to the selected date, actual forecast, profile, sensitivity, and interests. Outdoor quests require a suitable available forecast window. Accepted and completed quests survive reloads in localStorage. Surprise Me changes only the quest; it never silently replaces accepted or completed history.

Streaks count distinct selected calendar dates, not the raw number of completions. A streak through yesterday remains current until today ends. Future quests cannot be completed before their destination-local date.

## Architecture

The user selected the integrated TanStack Start server implementation instead of a separate Express process. It works in preview and after publication without another server.

```text
React / TanStack Start application
      |
      | typed server functions
      v
Server-only integration layer
      |
      ├── Geocoding + forecast → OpenWeatherMap
      ├── Structured recommendations → Groq
      ├── Deterministic score + date logic
      └── Bounded in-memory caches

Browser localStorage (atmos:v1 keys)
      ├── Preferences + theme + language + last location
      ├── Packing checklists
      └── Accepted quests + completed history
```

Weather is fetched independently from AI. The initial AI request generates all recommendation sections together. Only Surprise Me makes a second request, and it generates only a replacement quest. Numerical scores and date rules never come from the model.

## Prerequisites

- A current Node.js LTS release for local tooling.
- Bun 1.x (the repository includes `bun.lock`).
- An [OpenWeatherMap](https://openweathermap.org/api) API key with access to the free five-day/three-hour forecast and geocoding APIs.
- A [Groq](https://console.groq.com/) API key and a currently supported JSON-capable model available on your tier.

Provider free-tier quotas and model availability can change; this project does not guarantee either.

## Installation and configuration

```bash
git clone <this-repository-url>
cd <repository-name>
bun install
cp .env.example .env.local
```

Fill `.env.local`:

```env
OPENWEATHERMAP_API_KEY=
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
```

`GROQ_MODEL` is configurable because model availability changes. Select a model listed for your Groq account that supports JSON object responses. `.env.local` is ignored by Git; never put credentials in source code, browser storage, or `VITE_` variables.

## Development

```bash
bun run dev
```

Open the local URL printed by Vite (normally `http://localhost:8080` in this workspace). Without credentials, the app shows an honest setup state and never fabricates a forecast or AI response.

## Testing, linting, and production build

```bash
bun run test -- --maxWorkers=2
bun run lint
bun run build
bun run preview
```

Tests do not contact live providers or consume API quota. They cover timezone boundaries, normalization, missing values, available dates, representative samples, score behavior and hazard caps, quest completion/streak rules, cache expiry/bounds, and AI schemas. CI runs lint, tests, and the same production build without credentials.

## Server function contract

All functions validate inputs with Zod and execute on the server.

| Function               | Input                                                          | Result                                                                   |
| ---------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `searchCities`         | Trimmed query, 2–100 characters                                | Normalized matching cities and coordinate identifiers                    |
| `getWeather`           | Valid coordinates/location, optional ISO date, sensitivity     | Available dates, selected samples, daily summary, score, fetch timestamp |
| `getRecommendations`   | Weather input plus profile/interests and bounded recent titles | One validated structured recommendation payload                          |
| `regenerateQuest`      | Same context plus recent titles                                | One validated replacement side quest                                     |
| `getIntegrationStatus` | None                                                           | Booleans only; never secret values                                       |

Common controlled failures include missing/rejected credentials, provider throttling or timeout, unavailable dates, malformed provider data, and invalid AI output. The UI keeps provider and AI errors separate.

## Outdoor Suitability Score

Each available interval receives:

- Thermal comfort: **40%**; target around 20–24°C feels-like, with asymmetric sensitivity adjustments.
- Precipitation suitability: **30%**; based on probability, not rainfall amount.
- Wind suitability: **20%**; comfort declines above 8 km/h.
- General condition: **10%**.

The daily score averages available samples from 08:00–20:00 local time, or all available samples when that range has none. The best window is the highest-scoring available three-hour sample. Conservative app-defined caps apply to thunderstorms (20), feels-like temperatures at or below −15°C/above 40°C (20), winds at or above 62 km/h or extreme temperatures (25), and winds at or above 40 km/h (45). These are not official warning thresholds.

## Usage examples

1. Select Zagreb on a day with a rainy forecast. The app can produce waterproof layers, indoor plans, and a cozy creative quest.
2. Select Split on a hypothetical sunny weekend with the Athlete profile to emphasize suitable outdoor training windows and sportswear.
3. Select a cold destination and “I get cold easily” to lower thermal suitability and shift clothing, activities, and precautions toward warmth.

These scenarios describe intended behavior; actual results always depend on the returned forecast and AI response.

## Caching and limits

- Forecast cache: 10 minutes, 40 entries; one response supports all available dates.
- City cache: 30 minutes, 60 entries.
- Recommendation cache: 30 minutes, 60 entries, keyed by location/date/forecast/preferences/context.
- Caches are bounded, in-memory, per server instance, and disappear on restart.
- The client disables repeated quest regeneration while a request is active. There is no claim of durable distributed rate limiting; a public high-traffic deployment still needs platform-level abuse and quota controls.

## Known limitations

- The rolling forecast is not five guaranteed complete calendar days; first/final local days can be partial.
- Three-hour samples do not provide hourly precision or historical/long-range forecasts.
- The fixed provider offset cannot perfectly represent every daylight-saving transition within the horizon.
- Forecasts and AI recommendations are uncertain and variable.
- The score is a comfort indicator, not an official weather or safety rating; no official alerts are fetched.
- localStorage is device/browser-specific, can be cleared, and does not synchronize across devices.
- No authentication, database, chatbot, maps, push notifications, Docker, paid APIs, or generated clothing images are included.

## Screenshots

Awaiting final application screenshots. No placeholder or fabricated screenshot links are included.
