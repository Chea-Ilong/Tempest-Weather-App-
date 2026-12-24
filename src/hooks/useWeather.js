import { useCallback, useEffect, useRef, useState } from "react"
import { fetchCurrent, fetchForecast } from "../lib/openweather"

const STALE_AFTER = 10 * 60 * 1000

function placeFromUrl() {
  const params = new URLSearchParams(window.location.search)
  if (!params.get("lat") || !params.get("lon")) return null
  const lat = Number(params.get("lat"))
  const lon = Number(params.get("lon"))
  if (!(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) return null
  return { lat, lon, name: params.get("name")?.slice(0, 80) || "", country: params.get("country")?.slice(0, 2) || "" }
}

function writePlaceToUrl({ lat, lon, name, country }) {
  const url = new URL(window.location.href)
  url.search = new URLSearchParams({ lat, lon, name, country: country || "" })
  window.history.replaceState({}, "", url)
}

/** Loads and holds the weather for one place. Opens on the shared link, or on `fallbackPlace`. */
export function useWeather({ fallbackPlace, onLoaded }) {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const requestRef = useRef(null)
  const wantedRef = useRef(null)
  const loadedAtRef = useRef(0)
  const onLoadedRef = useRef(onLoaded)
  const openedRef = useRef(false)

  useEffect(() => {
    onLoadedRef.current = onLoaded
  })

  const load = useCallback(async (place, { quiet = false } = {}) => {
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    wantedRef.current = place
    if (!quiet) setLoading(true)
    setError("")

    try {
      const [current, forecast] = await Promise.all([
        fetchCurrent(place, controller.signal),
        fetchForecast(place, controller.signal),
      ])
      const resolved = {
        name: place.name || current.name || "Unnamed place",
        state: place.state,
        country: place.country || current.sys.country,
        lat: current.coord.lat,
        lon: current.coord.lon,
      }
      loadedAtRef.current = Date.now()
      setReport({ place: resolved, current, forecast: forecast.list })
      writePlaceToUrl(resolved)
      if (!quiet) onLoadedRef.current?.(resolved)
    } catch (caught) {
      if (caught.name !== "AbortError" && !quiet) setError(caught.message)
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }, [])

  const retry = useCallback(() => wantedRef.current && load(wantedRef.current), [load])

  useEffect(() => {
    if (openedRef.current) return
    openedRef.current = true
    const place = placeFromUrl() ?? fallbackPlace
    if (place) load(place)
  }, [fallbackPlace, load])

  // Coming back to an old tab should show today's weather, not this morning's.
  useEffect(() => {
    const refresh = () => {
      const stale = Date.now() - loadedAtRef.current > STALE_AFTER
      if (!document.hidden && loadedAtRef.current && stale) load(wantedRef.current, { quiet: true })
    }
    document.addEventListener("visibilitychange", refresh)
    return () => document.removeEventListener("visibilitychange", refresh)
  }, [load])

  return { report, loading, error, load, retry }
}
