# Atmos AI — Personal Weather Assistant

**Technical assignment for Graia**

Atmos AI combines real weather forecasts with personalized AI recommendations to help users decide what to wear, what to bring, and how to plan their day.

**[Try the live demo](https://atmos-ai-graia.lovable.app/)**

![Atmos AI dashboard with weather, daily briefing and outdoor suitability score](docs/screenshots/dashboard.webp)

## Features

- Search for a city and select a date from the available weather forecast.
- View three-hour weather charts and a deterministic Outdoor Suitability Score (0–100).
- Get AI-generated outfit suggestions, activities, packing lists and precautions based on weather and personal preferences.
- Discover a Daily Side Quest, accept it, and track completion streaks.
- Switch between English and Croatian, and light and dark themes.

## How it works

1. The TypeScript backend retrieves forecasts from OpenWeatherMap and normalizes the weather data.
2. A deterministic algorithm calculates outdoor suitability from temperature, precipitation, wind and general weather conditions.
3. The backend sends weather data, preferences and a system prompt to Groq. The model returns structured JSON that is validated with Zod before display.
4. If Groq is temporarily unavailable or rate limited, an optional OpenAI fallback can handle the request. Weather data remains available even if both AI services fail.

**Tech stack:** React, TypeScript, TanStack Start, Tailwind CSS, Recharts, Zod, OpenWeatherMap, Groq and optional OpenAI.

API keys stay on the server. Preferences and quest progress are stored in browser localStorage; relevant forecast data and preferences are sent to the active AI provider. No accounts or database are required.

### User flow and architecture

```mermaid
flowchart TD
    A["1. Search for a city or choose a suggested city<br/>React UI"] --> B["2. Select city, forecast date and preferences<br/>React + localStorage"]
    A -. "City search" .-> G["OpenWeatherMap Geocoding API<br/>TanStack Start GET"]
    B --> C["3. Request forecast<br/>TanStack Query + TanStack Start GET"]
    C --> D["4. Validate input, check cache, fetch forecast if needed<br/>Zod + TypeScript + OpenWeatherMap"]
    D --> E["5. Normalize weather and calculate Outdoor Score<br/>Deterministic TypeScript logic"]
    E --> F["6. Display forecast, score and charts<br/>React + Recharts + Tailwind CSS"]
    E --> H["7. Request personalized recommendations<br/>TanStack Start POST"]
    H --> I["8. Build system prompt and JSON context<br/>Forecast + user preferences"]
    I --> J["9. Groq LLM<br/>Generate structured JSON"]
    J -->|"Successful response"| K["10. Validate JSON and forecast time windows<br/>Zod + TypeScript"]
    J -->|"429, 5xx or network failure"| L["Optional OpenAI fallback<br/>If configured and within hourly limit"]
    L -->|"Successful response"| K
    K -->|"Valid"| M["11. Display AI briefing, outfit, side quest and planner<br/>React + Tailwind CSS"]
    K -->|"Still invalid after one retry"| N["AI unavailable; forecast remains visible"]
    L -->|"Unavailable, disabled or limit reached"| N
    J -->|"Other provider error"| N
    M --> O["12. Accept quests and track progress<br/>Browser localStorage"]
```

Weather calculations run on the server; charts render on the client. A forecast is loaded for the first available date by default, and the same flow updates when the date or preferences change. The backend uses in-memory caching to reduce redundant API calls.

## Getting started

**Requirements:** Node.js LTS, [Bun](https://bun.sh/), an [OpenWeatherMap API key](https://openweathermap.org/api) and a [Groq API key](https://console.groq.com/keys).

```bash
git clone https://github.com/borosaa/atmos-ai-graia.git
cd atmos-ai-graia
bun install --frozen-lockfile
cp .env.example .env.local
```

Enter your API keys in `.env.local`:

```env
OPENWEATHERMAP_API_KEY=
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
```

To enable the optional paid OpenAI fallback, set `OPENAI_API_KEY` in `.env.local` (or in server-side Lovable Secrets when hosted). The model is configurable via `OPENAI_MODEL`. The fallback defaults to 20 requests per hour per server instance; set `OPENAI_FALLBACK_MAX_PER_HOUR=0` to disable it. See `.env.example` for all available settings.

Never commit real API keys.

```bash
bun run dev
```

Open the local URL printed in your terminal.

## Example usage

1. Search for **Zagreb** and choose an available forecast date.
2. Open **Preferences** and choose a lifestyle profile, temperature sensitivity and interests. For example, select **Traveler**, **I get cold easily**, and **Photography**.
3. Save your preferences to receive personalized recommendations. On a cool day, the app may suggest warm layers, a suitable outdoor window and a photography side quest.

![Preferences dialog with lifestyle profiles, temperature sensitivity and interests](docs/screenshots/preferences.webp)

Actual results depend on the forecast and model response.

![Daily Side Quest, outfit recommendations, weather chart and smart planner](docs/screenshots/ai-recommendations.webp)

![Packing checklist, weather precautions, available forecast dates and quest progress](docs/screenshots/packing-and-forecast.webp)

## Testing

```bash
bun run test -- --maxWorkers=2
bun run lint
bun run build
```

Tests use mocked provider responses and cover the weather calculations, AI response validation, fallback behavior, caching and quest logic. [GitHub Actions](https://github.com/borosaa/atmos-ai-graia/actions) runs tests, lint and build automatically.

## Notes

Forecasts are limited to OpenWeatherMap's available three-hour samples. AI suggestions are not official weather warnings. The fallback limit and cache are in-memory per server instance, not a distributed spending cap.

Developed with AI-assisted coding using Lovable.
