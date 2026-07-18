import { useCallback, useEffect, useRef, useState } from "react"
import ActivitySuggestions from "./components/ActivitySuggestions"
import AstronomicalData from "./components/AstronomicalData"
import CityCard from "./components/CityCard"
import MoonPhaseDisplay from "./components/MoonPhaseDisplay"
import RadarView from "./components/RadarView"
import SkyAnimation from "./components/SkyAnimation"
import {
  buildAstronomicalData,
  formatDate,
  formatTemperature,
  formatTime,
  formatWind,
  locationKey,
  locationLabel,
  processDailyForecast,
} from "./weather"

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const API_URL = "https://api.openweathermap.org"

const readStorage = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable in private browsing; the in-memory feature still works.
  }
}

const readLocations = (key, allowLegacy = false) => {
  const value = readStorage(key, [])
  if (!Array.isArray(value)) return []
  return value.filter(
    (item) =>
      (allowLegacy && typeof item === "string") ||
      (item &&
        typeof item.name === "string" &&
        Number.isFinite(Number(item.lat)) &&
        Number.isFinite(Number(item.lon))),
  )
}

const weatherUrl = (path, params) =>
  `${API_URL}${path}?${new URLSearchParams({ ...params, appid: API_KEY }).toString()}`

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal })
  if (response.ok) return response.json()

  if (response.status === 401) throw new Error("Weather service authentication failed.")
  if (response.status === 404) throw new Error("We could not find that location.")
  if (response.status === 429) throw new Error("Weather service limit reached. Please try again shortly.")
  throw new Error("Weather data is temporarily unavailable.")
}

function App() {
  const [query, setQuery] = useState("")
  const [locationOptions, setLocationOptions] = useState([])
  const [activeLocation, setActiveLocation] = useState(null)
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [dailyForecast, setDailyForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [unit, setUnit] = useState(() => (readStorage("weatherUnit", "metric") === "imperial" ? "imperial" : "metric"))
  const [savedCities, setSavedCities] = useState(() => readLocations("savedCities", true))
  const [citiesWeather, setCitiesWeather] = useState([])
  const [recentLocations, setRecentLocations] = useState(() => readLocations("recentLocations"))
  const [showRadar, setShowRadar] = useState(true)
  const requestRef = useRef(null)
  const loadedUrlRef = useRef(false)

  const loadLocation = useCallback(async (location, addToRecent = true) => {
    if (!API_KEY) {
      setError("Weather API key is missing. Add VITE_OPENWEATHER_API_KEY to the local environment.")
      return
    }

    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError("")
    setNotice("")
    setLocationOptions([])

    try {
      const params = { lat: location.lat, lon: location.lon, units: "metric" }
      const [current, forecastData] = await Promise.all([
        fetchJson(weatherUrl("/data/2.5/weather", params), controller.signal),
        fetchJson(weatherUrl("/data/2.5/forecast", params), controller.signal),
      ])
      const resolvedLocation = {
        ...location,
        name: current.name || location.name,
        country: current.sys.country || location.country,
        lat: current.coord.lat,
        lon: current.coord.lon,
      }

      setActiveLocation(resolvedLocation)
      setWeather(current)
      setForecast(forecastData.list)
      setDailyForecast(processDailyForecast(forecastData.list, current.timezone))
      setQuery(resolvedLocation.name)
      setShowRadar(true)

      const url = new URL(window.location.href)
      url.search = new URLSearchParams({
        lat: resolvedLocation.lat,
        lon: resolvedLocation.lon,
        name: resolvedLocation.name,
        country: resolvedLocation.country || "",
      })
      window.history.replaceState({}, "", url)

      if (addToRecent) {
        setRecentLocations((previous) => {
          const next = [resolvedLocation, ...previous.filter((item) => locationKey(item) !== locationKey(resolvedLocation))].slice(
            0,
            5,
          )
          writeStorage("recentLocations", next)
          return next
        })
      }
    } catch (caught) {
      if (caught.name !== "AbortError") {
        setError(caught instanceof TypeError ? "You appear to be offline. Check your connection and retry." : caught.message)
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    writeStorage("weatherUnit", unit)
  }, [unit])

  useEffect(() => {
    if (loadedUrlRef.current) return
    loadedUrlRef.current = true
    const params = new URLSearchParams(window.location.search)
    const lat = Number(params.get("lat"))
    const lon = Number(params.get("lon"))
    if (params.has("lat") && params.has("lon") && Number.isFinite(lat) && Number.isFinite(lon)) {
      loadLocation(
        {
          lat,
          lon,
          name: params.get("name") || "Shared location",
          country: params.get("country") || "",
        },
        false,
      )
    }
  }, [loadLocation])

  useEffect(() => {
    if (!API_KEY || savedCities.length === 0) {
      setCitiesWeather([])
      return
    }

    const controller = new AbortController()
    const loadSavedCities = async () => {
      const results = await Promise.all(
        savedCities.map(async (saved) => {
          try {
            let location = saved
            if (typeof saved === "string") {
              const matches = await fetchJson(
                weatherUrl("/geo/1.0/direct", { q: saved, limit: 1 }),
                controller.signal,
              )
              if (!matches[0]) return null
              location = matches[0]
            }
            const current = await fetchJson(
              weatherUrl("/data/2.5/weather", { lat: location.lat, lon: location.lon, units: "metric" }),
              controller.signal,
            )
            return {
              location: {
                ...location,
                name: current.name || location.name,
                country: current.sys.country || location.country,
                lat: current.coord.lat,
                lon: current.coord.lon,
              },
              weather: current,
            }
          } catch (caught) {
            if (caught.name !== "AbortError") console.error("Saved city failed to load:", caught)
            return null
          }
        }),
      )

      if (controller.signal.aborted) return
      const available = results.filter(Boolean)
      setCitiesWeather(available)
      if (savedCities.some((saved) => typeof saved === "string")) {
        const migrated = available.map(({ location }) => location)
        setSavedCities(migrated)
        writeStorage("savedCities", migrated)
      }
    }

    loadSavedCities()
    return () => controller.abort()
  }, [savedCities])

  const search = async (event) => {
    event.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) {
      setError("Enter a city or place name.")
      return
    }
    if (!API_KEY) {
      setError("Weather API key is missing. Add VITE_OPENWEATHER_API_KEY to the local environment.")
      return
    }

    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError("")
    setNotice("Finding matching locations…")

    try {
      const matches = await fetchJson(
        weatherUrl("/geo/1.0/direct", { q: trimmed, limit: 5 }),
        controller.signal,
      )
      if (!matches.length) throw new Error("We could not find that location.")
      await loadLocation(matches[0])
      setLocationOptions(matches.slice(1))
    } catch (caught) {
      if (caught.name !== "AbortError") setError(caught.message)
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  const useCurrentLocation = () => {
    if (!API_KEY) {
      setError("Weather API key is missing. Add VITE_OPENWEATHER_API_KEY to the local environment.")
      return
    }
    if (!navigator.geolocation) {
      setError("Location services are not supported by this browser.")
      return
    }
    setError("")
    setNotice("Waiting for location permission…")
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        let location = { name: "Current location", lat: coords.latitude, lon: coords.longitude }
        try {
          const [match] = await fetchJson(
            weatherUrl("/geo/1.0/reverse", { lat: coords.latitude, lon: coords.longitude, limit: 1 }),
          )
          if (match) location = match
        } catch {
          // Coordinates are enough to load weather if reverse geocoding is unavailable.
        }
        loadLocation(location)
      },
      (geolocationError) => {
        setNotice("")
        setError(
          geolocationError.code === geolocationError.PERMISSION_DENIED
            ? "Location permission was denied. Search for your city instead."
            : "Your location could not be determined.",
        )
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 10 * 60 * 1000 },
    )
  }

  const addSavedCity = () => {
    if (!activeLocation) return
    setSavedCities((previous) => {
      if (previous.some((item) => typeof item !== "string" && locationKey(item) === locationKey(activeLocation))) return previous
      const next = [...previous, activeLocation]
      writeStorage("savedCities", next)
      setNotice(`${activeLocation.name} saved.`)
      return next
    })
  }

  const removeSavedCity = (location) => {
    const next = savedCities.filter(
      (item) => typeof item === "string" || locationKey(item) !== locationKey(location),
    )
    setSavedCities(next)
    writeStorage("savedCities", next)
    setNotice(`${location.name} removed from saved locations.`)
  }

  const shareLocation = async () => {
    const shareData = { title: `${activeLocation.name} weather`, url: window.location.href }
    try {
      if (navigator.share) await navigator.share(shareData)
      else {
        await navigator.clipboard.writeText(shareData.url)
        setNotice("Share link copied.")
      }
    } catch (caught) {
      if (caught.name !== "AbortError") setNotice("Could not share this location.")
    }
  }

  const timezone = weather?.timezone || 0
  const astronomy = weather ? buildAstronomicalData(weather) : null
  const isDay = !weather || (Date.now() / 1000 > weather.sys.sunrise && Date.now() / 1000 < weather.sys.sunset)
  const isSaved =
    activeLocation &&
    savedCities.some((item) => typeof item !== "string" && locationKey(item) === locationKey(activeLocation))

  return (
    <div
      className={`relative isolate min-h-dvh overflow-x-hidden text-white transition-colors duration-500 ${
        isDay
          ? "bg-[radial-gradient(circle_at_top_right,_#38bdf8_0,_#2563eb_35%,_#172554_100%)]"
          : "bg-[radial-gradient(circle_at_top_right,_#4338ca_0,_#312e81_40%,_#111827_100%)]"
      }`}
    >
      <header className="relative z-20 border-b border-white/10 bg-slate-950/15 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-3 px-4 py-4 xs:flex-row xs:items-center xs:justify-between sm:px-6">
          <a
            href={import.meta.env.BASE_URL}
            className="min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-100/70">Tempest</p>
            <h1 className="text-lg font-bold xs:text-xl sm:text-2xl">Weather, without the clutter</h1>
          </a>
          <button
            type="button"
            onClick={() => setUnit(unit === "metric" ? "imperial" : "metric")}
            aria-label={`Switch to ${unit === "metric" ? "Fahrenheit" : "Celsius"}`}
            className="relative flex shrink-0 rounded-full border border-white/15 bg-white/10 p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span
              aria-hidden="true"
              className={`absolute left-1 top-1 h-10 w-10 rounded-full bg-white shadow transition-transform duration-300 ease-out ${
                unit === "imperial" ? "translate-x-10" : ""
              }`}
            />
            {[
              ["metric", "°C"],
              ["imperial", "°F"],
            ].map(([value, label]) => (
              <span
                key={value}
                className={`relative z-10 grid min-h-10 min-w-10 place-items-center px-2 text-sm font-semibold transition-colors duration-300 ${
                  unit === value ? "text-blue-950" : "text-white"
                }`}
              >
                {label}
              </span>
            ))}
          </button>
        </div>
      </header>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 top-32 z-0 h-52 w-52 opacity-80 xs:top-20 sm:-right-2 sm:h-60 sm:w-60"
      >
        <SkyAnimation isDay={isDay} />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8" aria-busy={loading}>
        <section aria-labelledby="search-heading" className="mx-auto max-w-3xl">
          <h2 id="search-heading" className="sr-only">
            Find weather
          </h2>
          <form onSubmit={search} className="flex flex-col gap-2 sm:flex-row">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">City or place</span>
              <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                ⌕
              </span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search city or place"
                autoComplete="off"
                className="min-h-12 w-full rounded-2xl border border-white/20 bg-white/10 py-3 pl-11 pr-4 text-base text-white shadow-lg outline-none placeholder:text-blue-100/60 focus:border-white/60 focus:ring-4 focus:ring-white/10"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="min-h-12 rounded-2xl bg-white px-6 font-bold text-blue-950 shadow-lg hover:bg-blue-50 disabled:cursor-wait disabled:opacity-60"
            >
              {loading ? "Loading…" : "Search"}
            </button>
            <button
              type="button"
              onClick={useCurrentLocation}
              className="min-h-12 rounded-2xl border border-white/20 bg-white/10 px-4 font-semibold hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span aria-hidden="true">◎</span> Use my location
            </button>
          </form>

          {recentLocations.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Recent searches">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-100/70">Recent</span>
              {recentLocations.map((location) => (
                <button
                  key={locationKey(location)}
                  type="button"
                  onClick={() => loadLocation(location)}
                  className="min-h-9 rounded-full bg-white/10 px-3 text-sm hover:bg-white/20"
                >
                  {location.name}
                </button>
              ))}
            </div>
          )}

          {locationOptions.length > 0 && (
            <div className="mt-3 rounded-2xl border border-white/15 bg-slate-950/40 p-2 backdrop-blur-xl">
              <p className="px-3 py-2 text-sm text-blue-100">Other matching locations</p>
              {locationOptions.map((location) => (
                <button
                  key={locationKey(location)}
                  type="button"
                  onClick={() => loadLocation(location)}
                  className="block min-h-11 w-full rounded-xl px-3 text-left hover:bg-white/10"
                >
                  {locationLabel(location)}
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="mx-auto mt-4 max-w-3xl" aria-live="polite">
          {notice && !error && <p className="rounded-xl bg-white/10 px-4 py-3 text-sm text-blue-50">{notice}</p>}
          {error && (
            <div role="alert" className="flex items-center justify-between gap-4 rounded-xl border border-red-300/30 bg-red-950/45 px-4 py-3">
              <p>{error}</p>
              {activeLocation && (
                <button type="button" className="font-semibold underline" onClick={() => loadLocation(activeLocation)}>
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        {!weather && !loading && (
          <section className="mx-auto mt-16 max-w-xl text-center">
            <div aria-hidden="true" className="mb-5 text-7xl">
              🌦️
            </div>
            <h2 className="text-3xl font-bold">Your forecast starts with a place</h2>
            <p className="mt-3 text-blue-100">Search for a city or use your current location for local conditions.</p>
          </section>
        )}

        {weather && (
          <div className="mt-8 space-y-6">
            <section className="overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-2xl backdrop-blur-xl">
              <div className="p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-blue-100">{formatDate(weather.dt, timezone, { weekday: "long" })}</p>
                    <h2 className="mt-1 text-3xl font-bold sm:text-4xl">{locationLabel(activeLocation)}</h2>
                    <p className="mt-1 text-sm text-blue-100/75">Updated {formatTime(weather.dt, timezone)} local time</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={isSaved}
                      onClick={addSavedCity}
                      className="min-h-11 rounded-full border border-white/15 bg-white/10 px-4 font-semibold hover:bg-white/20 disabled:opacity-60"
                    >
                      <span aria-hidden="true">{isSaved ? "★" : "☆"}</span> {isSaved ? "Saved" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={shareLocation}
                      className="min-h-11 rounded-full border border-white/15 bg-white/10 px-4 font-semibold hover:bg-white/20"
                    >
                      Share
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
                  <div className="flex items-center gap-4">
                    <img
                      src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                      alt=""
                      className="h-24 w-24"
                    />
                    <div>
                      <p className="text-6xl font-bold tracking-tight sm:text-7xl">{formatTemperature(weather.main.temp, unit)}</p>
                      <p className="mt-1 text-xl capitalize text-blue-50">{weather.weather[0].description}</p>
                      <p className="mt-1 text-blue-100">
                        Feels like {formatTemperature(weather.main.feels_like, unit)}
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 gap-3">
                    {[
                      [
                        "Today high / low",
                        `${formatTemperature(dailyForecast[0]?.dailyMax ?? weather.main.temp_max, unit)} / ${formatTemperature(
                          dailyForecast[0]?.dailyMin ?? weather.main.temp_min,
                          unit,
                        )}`,
                      ],
                      ["Next 3h rain", `${Math.round((forecast[0]?.pop || 0) * 100)}%`],
                      ["Humidity", `${weather.main.humidity}%`],
                      ["Wind", formatWind(weather.wind.speed, unit)],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-2xl bg-slate-950/15 p-3">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-blue-100/70">{label}</dt>
                        <dd className="mt-1 font-semibold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-xl backdrop-blur-xl sm:p-7">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-2xl font-bold">Next 18 hours</h2>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
                {forecast.slice(0, 6).map((hour) => (
                  <article key={hour.dt} className="rounded-2xl bg-slate-950/15 p-3 text-center">
                    <p className="text-sm font-semibold">{formatTime(hour.dt, timezone)}</p>
                    <img
                      src={`https://openweathermap.org/img/wn/${hour.weather[0].icon}@2x.png`}
                      alt={hour.weather[0].description}
                      className="mx-auto h-14 w-14"
                    />
                    <p className="text-lg font-bold">{formatTemperature(hour.main.temp, unit)}</p>
                    <p className="mt-1 text-xs text-sky-100">💧 {Math.round((hour.pop || 0) * 100)}%</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-xl backdrop-blur-xl sm:p-7">
              <h2 className="text-2xl font-bold">5-day outlook</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {dailyForecast.map((day) => (
                  <article key={day.dt} className="rounded-2xl bg-slate-950/15 p-4 text-center">
                    <h3 className="font-bold">{formatDate(day.dt, timezone)}</h3>
                    <img
                      src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`}
                      alt={day.weather[0].description}
                      className="mx-auto h-16 w-16"
                    />
                    <p className="font-bold">
                      {formatTemperature(day.dailyMax, unit)}{" "}
                      <span className="font-normal text-blue-100">{formatTemperature(day.dailyMin, unit)}</span>
                    </p>
                    {day.precipitationProbability > 0.1 && (
                      <p className="mt-2 text-xs text-sky-100">
                        Rain {Math.round(day.precipitationProbability * 100)}%
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>

            <section aria-labelledby="details-heading">
              <h2 id="details-heading" className="mb-4 text-2xl font-bold">
                Explore more
              </h2>
              <div className="space-y-3">
                <details open className="group rounded-3xl border border-white/15 bg-white/10 shadow-xl backdrop-blur-xl">
                  <summary className="cursor-pointer list-none rounded-3xl p-5 text-lg font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:p-6">
                    <span className="flex items-center justify-between">
                      Activity ideas <span aria-hidden="true" className="transition-transform group-open:rotate-45">＋</span>
                    </span>
                  </summary>
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                    <ActivitySuggestions weather={weather} />
                  </div>
                </details>

                <details open className="group rounded-3xl border border-white/15 bg-white/10 shadow-xl backdrop-blur-xl">
                  <summary className="cursor-pointer list-none rounded-3xl p-5 text-lg font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:p-6">
                    <span className="flex items-center justify-between">
                      Sun, moon & photography <span aria-hidden="true" className="transition-transform group-open:rotate-45">＋</span>
                    </span>
                  </summary>
                  <div className="grid gap-5 px-5 pb-5 md:grid-cols-[1.5fr_1fr] sm:px-6 sm:pb-6">
                    <AstronomicalData
                      astronomicalData={astronomy}
                      sunrise={weather.sys.sunrise}
                      sunset={weather.sys.sunset}
                      timezoneOffset={timezone}
                    />
                    <MoonPhaseDisplay
                      moonPhase={astronomy.moonPhase}
                      illumination={astronomy.moonIllumination}
                      moonName={astronomy.moonName}
                    />
                  </div>
                </details>

                <details
                  open
                  className="group rounded-3xl border border-white/15 bg-white/10 shadow-xl backdrop-blur-xl"
                  onToggle={(event) => setShowRadar(event.currentTarget.open)}
                >
                  <summary className="cursor-pointer list-none rounded-3xl p-5 text-lg font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:p-6">
                    <span className="flex items-center justify-between">
                      Weather map <span aria-hidden="true" className="transition-transform group-open:rotate-45">＋</span>
                    </span>
                  </summary>
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                    {showRadar && <RadarView lat={weather.coord.lat} lon={weather.coord.lon} apiKey={API_KEY} />}
                  </div>
                </details>
              </div>
            </section>
          </div>
        )}

        {citiesWeather.length > 0 && (
        <section className="mt-10" aria-labelledby="saved-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-100/70">Quick access</p>
              <h2 id="saved-heading" className="text-2xl font-bold">
                Saved locations
              </h2>
            </div>
            <span className="text-sm text-blue-100">{citiesWeather.length} saved</span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {citiesWeather.map(({ location, weather: cityWeather }) => (
              <CityCard
                key={locationKey(location)}
                location={location}
                cityWeather={cityWeather}
                unit={unit}
                onRemove={() => removeSavedCity(location)}
                onSelect={() => loadLocation(location)}
              />
            ))}
          </div>
        </section>
        )}
      </main>

      <footer className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-blue-100/70 sm:px-6">
        Weather data by OpenWeather · Times shown for each location
      </footer>
    </div>
  )
}

export default App
