# Atmos AI — Personal Weather Assistant

**Technical assignment for Graia**

Atmos AI combines real weather forecasts with personalized LLM recommendations to help users decide what to wear, when to go outside, and how to plan their day.

**[Open the live demo](https://atmos-ai-graia.lovable.app/)**

## Quick demo

1. Open the live demo and search for a city (for example, Zagreb).
2. Select an available forecast date.
3. Open Preferences and choose a lifestyle profile, temperature sensitivity, and interests.
4. Explore the weather charts, Outdoor Suitability Score, outfit recommendations, activity planner, packing checklist, and Daily Side Quest.
5. Accept a quest, or use **Surprise Me** to request a new one. Switch between English and Croatian using the language control.

Actual recommendations depend on the selected date, available forecast and AI response.

## Features

- City search and date selection using OpenWeatherMap's five-day forecast in three-hour intervals.
- AI-generated weather briefing, clothing recommendations, activity planner, packing checklist, and precautions.
- Personalized Daily Side Quests with local history, completion streaks, and milestones.
- Deterministic Outdoor Suitability Score (0–100) and the best available outdoor interval.
- Interactive weather charts, responsive layout, dark/light themes, and English/Croatian localization.
- Optional OpenAI fallback: Groq stays the primary LLM, and OpenAI takes over only when Groq is rate limited or unavailable.
- Separate weather and AI error states: the forecast remains available if the LLM integration fails.

## Screenshots

### Welcome screen

![Atmos AI welcome screen with city search and language controls](docs/screenshots/welcome.webp)

### Forecast overview and quest history

![Available forecast days, quest streaks and achievement cards](docs/screenshots/quest-history.webp)

<details>
<summary>Graceful degradation — forecast and charts during an AI provider rate limit</summary>

These screenshots show a real provider request-limit event. The forecast, deterministic outdoor score and weather charts remain available while AI recommendations display a retry state.

![Zagreb forecast and outdoor suitability score with AI retry message](docs/screenshots/forecast-fallback.webp)

![Three-hour temperature chart and forecast dates while AI recommendations are unavailable](docs/screenshots/charts-fallback.webp)

</details>

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Recharts |
| Backend | TypeScript server functions with TanStack Start |
| Weather data | OpenWeatherMap geocoding and forecast APIs |
| LLM | Groq Chat Completions API (primary, configurable model); optional OpenAI fallback |
| Validation | Zod |
| Client state and persistence | TanStack Query, browser localStorage |
| Tooling and CI | Bun, Vite, Vitest, ESLint, GitHub Actions |

## Architecture and data flow

```text
User selects a city, date and preferences
                    |
                    v
React frontend / TanStack Query
                    |
                    v
TanStack Start server functions (validated inputs)
                    |
                    +-- OpenWeatherMap --> normalized forecast + outdoor score
                    |                              |
                    |                              v
                    +-- Groq API <-- forecast + preferences + system prompt
                    |      |
                    |      +-- on 429 / 5xx / network error or timeout
                    |             --> OpenAI API (optional fallback, same prompt)
                    |
                    v
Validated recommendations --> React dashboard

Browser localStorage --> preferences, language, theme, packing and quests
```

The backend fetches and normalizes weather data, applies timezone and date logic, and calculates the outdoor score. It then supplies relevant forecast samples and user preferences to the Groq model as structured context. The LLM returns a JSON object; Zod and additional interval rules validate the result before it reaches the frontend. A validation failure can trigger one retry. Surprise Me generates a replacement quest separately, without regenerating the entire dashboard.

### Optional OpenAI fallback

Groq is always called first. OpenAI is used only when Groq returns HTTP 429, a 5xx error, or cannot be reached (network error or timeout), and only when `OPENAI_API_KEY` is configured. A successful Groq response never triggers an OpenAI call. Both providers receive the same system prompt, weather context and preferences, and their output passes the same Zod schemas and interval rules, so every AI feature (briefing, outfit, planner, packing, precautions, Daily Side Quest and Surprise Me) works with either one, in English and Croatian.

- **No wasted retries:** after a Groq 429 the server stops calling Groq for the duration of its `Retry-After` header (60 seconds if absent, capped at 15 minutes) and goes straight to the fallback.
- **Cost guard:** at most `OPENAI_FALLBACK_MAX_PER_HOUR` fallback requests per hour (default 20; `0` disables the fallback). The counter is in-memory per server instance, so it is a conservative guard rather than a distributed limit.
- **Transparency:** the server logs which provider handled each request (never keys or content), and the dashboard footer shows whether recommendations came from Groq or OpenAI.
- **Graceful failure:** if both providers fail, or the fallback is not configured, the forecast, charts and outdoor score remain available and the AI sections show a retry state.

API credentials stay on the server. Preferences and quest progress are stored in the user's browser; relevant preferences and weather context are sent to Groq (or to OpenAI when the fallback runs) when generating recommendations. There is no account system or database.

### Key source files

| File | Responsibility |
| --- | --- |
| `src/routes/index.tsx` | Dashboard state, requests, and user interactions |
| `src/lib/atmos.functions.ts` | Validated server functions |
| `src/lib/weather.server.ts` | OpenWeatherMap and Groq integration, OpenAI fallback, prompts, validation, caching |
| `src/lib/weather.ts` | Forecast normalization, date handling, and outdoor scoring |
| `src/lib/atmos.ts` | Data types and Zod schemas |
| `src/lib/storage.ts` | Browser storage |
| `src/lib/quest.ts` | Quest completion and streak calculations |
| `src/lib/i18n.tsx` | English and Croatian translations |

### Outdoor Suitability Score

The score is calculated in the backend rather than generated by the LLM:

| Factor | Weight |
| --- | ---: |
| Thermal comfort (adjusted for temperature sensitivity) | 40% |
| Precipitation suitability | 30% |
| Wind comfort | 20% |
| General weather condition | 10% |

The daily score averages available samples from 08:00–20:00 local time, or all samples if none fall in that range. Hazard-related caps and separate planner/quest validation rules constrain unsuitable recommendations. The score is a comfort indicator, not an official safety rating.

## Local installation

### Prerequisites

- A current Node.js LTS release and [Bun](https://bun.sh/) 1.x.
- An [OpenWeatherMap API key](https://openweathermap.org/api) with geocoding and five-day/three-hour forecast access.
- A [Groq API key](https://console.groq.com/) and an available JSON-capable model.
- Optional: an [OpenAI API key](https://platform.openai.com/api-keys) for the fallback. OpenAI usage is billed by OpenAI.

The application is designed to work with the providers' free tiers, subject to current quotas and model availability.

### Setup

```bash
git clone https://github.com/borosaa/atmos-ai-graia.git
cd atmos-ai-graia
bun install --frozen-lockfile
cp .env.example .env.local
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp` if needed.

Edit `.env.local` with your own API keys:

```env
OPENWEATHERMAP_API_KEY=
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
```

To enable the optional fallback, also set:

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
OPENAI_FALLBACK_MAX_PER_HOUR=20
```

Never commit real credentials. Use the model available to your Groq account if the default model is not supported.

### Run

```bash
bun run dev
```

Open the URL printed in the terminal (typically `http://localhost:8080`). If the API keys are missing, the application shows a setup/error state rather than inventing weather or recommendations.

## Testing and production build

```bash
bun run test -- --maxWorkers=2
bun run lint
bun run build
bun run preview
```

The unit tests cover the Groq-to-OpenAI fallback (with mocked provider responses), forecast normalization, destination-local dates, score calculations, quest rules, cache behavior, schemas, storage and routing. They do not require live providers or API quota. [GitHub Actions](https://github.com/borosaa/atmos-ai-graia/actions) runs lint, tests and a production build on pushes and pull requests.

## Server functions

| Function | Purpose |
| --- | --- |
| `searchCities` | Search for locations and coordinates |
| `getWeather` | Return the selected forecast, available dates and outdoor score |
| `getRecommendations` | Generate and validate personalized AI recommendations |
| `regenerateQuest` | Generate and validate a replacement side quest |
| `getIntegrationStatus` | Return whether provider credentials are configured, never their values |

## Caching and limitations

- Forecasts are cached for 10 minutes (up to 40 entries); city results and AI recommendations for 30 minutes (up to 60 entries each).
- Caches are bounded and in-memory per server instance; high-traffic deployment would need shared caching, rate limits and quota monitoring.
- Forecasts have three-hour granularity; the rolling horizon may contain partial days and does not provide historical or long-range data.
- The fixed provider timezone offset may not capture daylight-saving transitions.
- LLM recommendations may vary and are not guaranteed to be factually correct, even with validation.
- Local storage is device/browser-specific and is not synchronized across devices.

## Development note

Developed with AI-assisted coding using Lovable. The implementation uses real weather and LLM integrations, validated responses, deterministic scoring, local persistence, and automated tests.
