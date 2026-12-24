# Architecture

Tempest is a single-page React app with no server of its own. The browser talks to OpenWeather directly.

## Folders

```text
src/
  App.jsx          Page layout and the wiring between hooks and sections
  components/      One file per section of the page
    ui/            Small shared pieces: Reveal, RollingNumber, Letters, Segmented, Toast
  hooks/           State and browser APIs
  lib/             Plain functions with no React
  sky/             The animated sky: engine, shader, landscape, particles, lightning
  styles/          Motion, weather icon and map styles
```

`lib/` holds the logic worth testing. Only `openweather.js`, `geolocation.js` and `storage.js` touch the network or the browser.

## How data moves

```text
place ──> useWeather ──> current + forecast
                              │
                     buildTimeline (9 points, now to about +24 h)
                              │
          useTimeline ──> cursor time
                              │
              ┌───────────────┴───────────────┐
         samplePoint                      sampleScene
      numbers and words                numbers for the sky
              │                               │
      CurrentConditions                      Sky
```

The cursor is the only thing that changes while you drag or play. The headline and the sky are both sampled from it, so they always agree.

Sections below the chart describe the present or the coming days, not the cursor. They are wrapped in `memo`, so moving the cursor does not re-render them.

## Main parts

| File | Job |
| --- | --- |
| `hooks/useWeather.js` | Loads one place, cancels outdated requests, keeps the address in step, and refreshes when you return to a tab after 10 minutes |
| `hooks/usePlaces.js` | Recent and saved places. Fetches weather only for saved places that are new to the list |
| `hooks/usePlaceSearch.js` | Suggestions, with a 260 ms delay so fast typing makes one request |
| `hooks/useTimeline.js` | The cursor: seek, play, pause and reset |
| `lib/timeline.js` | Joins the current reading and the forecast, and samples any moment between points |
| `lib/scene.js` | Turns weather into sky values such as rain strength and sun angle |
| `lib/sky-palette.js` | Picks the colours for a scene |

## Which place opens first

1. The place in the link, when it has valid `lat` and `lon` values.
2. The most recent place.
3. The welcome screen.

## Time zones

OpenWeather gives times in UTC and an offset in seconds. The helpers in `lib/format.js` add the offset and format as UTC, so every time on the page is local to the place, wherever the visitor is.

During polar day and night OpenWeather sends `0` for sunrise and sunset. `sunAngleAt` then uses the day or night letter in the icon code, and the sun section explains why there are no times.

## Stored data

| Key | Value |
| --- | --- |
| `savedCities` | Saved places. Early versions stored plain names, which are looked up and replaced on load |
| `recentLocations` | The last five places |
| `weatherUnit` | `metric` or `imperial` |
| `motion` | `true` or `false`, set only after someone uses the animation button |

## Known limits

- The free OpenWeather plan forecasts in 3-hour steps. Values between steps are blended, not measured.
- "Today" covers only the forecast hours left in the day, so its range narrows toward evening.
- The API key is visible in the browser. See the warning in the README.

## Tests

`npm test` covers the logic in `lib/`: time zones, unit conversion, sun position, scene values, timeline sampling, activity advice and chart curves. One test checks that white text has at least 4.5:1 contrast with the upper sky, in six kinds of weather at every half hour of the day.

The components and the drawing code have no automated tests, so check those in a browser.
