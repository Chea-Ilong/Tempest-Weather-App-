# Tempest Weather

A responsive React weather dashboard with local-time forecasts, geolocation, saved places, recent searches, activity ideas, astronomy details, and weather maps.

## Setup

Requires Node.js 20 or newer and an [OpenWeather API key](https://openweathermap.org/api).

```sh
npm install
cp .env.example .env
npm run dev
```

Set the key in `.env`:

```dotenv
VITE_OPENWEATHER_API_KEY=your_key_here
```

Variables prefixed with `VITE_` are included in the browser bundle. Restrict the key with provider controls where possible. For a public production deployment that must keep the key secret, proxy weather requests through a serverless function.

## Commands

```sh
npm run dev
npm run lint
npm test
npm run build
npm run preview
```

## Features

- Coordinate-based place search with alternate matches
- Current conditions, next 24 hours, and five-day outlook
- Location-correct dates, sunrise, sunset, and astronomy times
- Celsius/Fahrenheit conversion without refetching
- Current-location lookup, recent searches, and saved locations
- Shareable forecast URLs
- Activity and photography suggestions
- Lazy-loaded OpenWeather map layers

Saved places, recent searches, and unit preference stay in the current browser using `localStorage`.
