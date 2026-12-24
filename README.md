# Tempest Weather

A weather app where the sky is the interface. Search for a place and Tempest draws the sky over it from the live data. Drag through the next 24 hours to watch the light, rain and wind change.

![Lisbon at dusk, with the next 24 hours below](docs/images/dusk.webp)

| Thunderstorm | Clear night |
| --- | --- |
| ![A thunderstorm with rain and wind-blown leaves](docs/images/storm.webp) | ![A full moon and stars over the ridge](docs/images/night.webp) |

Live at [tempest-weather-app.vercel.app](https://tempest-weather-app.vercel.app). The screenshots use sample data.

## What it does

- **A live sky.** Sun height, moon phase, cloud cover, rain, snow, fog and wind all come from the reading. The turbines turn at a speed set by the real wind, and every place gets its own ridge line.
- **A day you can drag.** Move the cursor on the chart, use the arrow keys, or press "Play the day".
- **Quick search.** Suggestions as you type, recent places in an empty box, and `/` to jump to it from anywhere.
- **Five days** on one shared temperature scale, with the chance of rain or snow.
- **Wind, humidity, dew point, pressure, visibility and cloud cover** for right now.
- **Ideas for the day** that put safety first in storms, strong wind, heat and ice.
- **Sun and moon.** Sunrise, sunset, golden hour, blue hour and moon phase in the local time of the place.
- **A weather map** with rain, cloud, pressure, wind and temperature layers.
- **Saved places**, each shown under its own current sky, with undo when you remove one.
- **Links you can share.** The address always points to the place on screen.

## Run it

You need Node.js 20.9 or newer and a free [OpenWeather API key](https://openweathermap.org/api).

```sh
npm install
cp .env.example .env
npm run dev
```

Put your key in `.env`:

```dotenv
VITE_OPENWEATHER_API_KEY=your_key_here
```

> [!WARNING]
> Vite puts every `VITE_` variable in the browser bundle, so anyone can read this key on a deployed site. To keep it secret, send requests through a serverless function instead. All requests go through `src/lib/openweather.js`, so that is the one file to change.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm test` | Runs the unit tests with Node's test runner |
| `npm run lint` | Checks the code with ESLint |
| `npm run build` | Builds for production into `dist` |
| `npm run preview` | Serves the production build locally |

## Documentation

- [Architecture](docs/architecture.md): how the code is organised and how data moves through it
- [Animation](docs/animation.md): how weather becomes a moving sky, and how to add an effect
- [Design](docs/design.md): colours, type, motion and writing rules

## Built with

React 19, Vite, Tailwind CSS 4, WebGL, Canvas 2D, Leaflet and Lucide icons. The animation uses no animation library.

## Privacy

Saved places, recent places, the temperature unit and the animation setting stay in your browser's `localStorage`. Coordinates and searches go to OpenWeather to get the forecast. The map loads tiles from OpenStreetMap and OpenWeather.
