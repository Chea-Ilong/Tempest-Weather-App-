import { useCallback, useEffect, useState } from "react"
import { locationKey } from "../lib/format"
import { fetchCurrent, searchPlaces } from "../lib/openweather"
import { readPlaces, writeStorage } from "../lib/storage"

const RECENT_LIMIT = 5
const keyOf = (item) => (typeof item === "string" ? item : locationKey(item))

export function useRecentPlaces() {
  const [recent, setRecent] = useState(() => readPlaces("recentLocations"))

  const remember = useCallback((place) => {
    setRecent((previous) => {
      const others = previous.filter((item) => locationKey(item) !== locationKey(place))
      const next = [place, ...others].slice(0, RECENT_LIMIT)
      writeStorage("recentLocations", next)
      return next
    })
  }, [])

  return [recent, remember]
}

/** Saved places with their current weather. Only places that are new to the list are fetched. */
export function useSavedPlaces() {
  const [saved, setSaved] = useState(() => readPlaces("savedCities", true))
  const [readings, setReadings] = useState({})

  const update = useCallback((next) => {
    setSaved(next)
    writeStorage("savedCities", next)
  }, [])

  useEffect(() => {
    const missing = saved.filter((item) => !(keyOf(item) in readings))
    if (missing.length === 0) return
    const controller = new AbortController()

    const loadMissing = async () => {
      const results = await Promise.all(
        missing.map(async (item) => {
          try {
            const place = typeof item === "string" ? (await searchPlaces(item, controller.signal, 1))[0] : item
            return { item, place, current: place ? await fetchCurrent(place, controller.signal) : null }
          } catch {
            return { item, place: null, current: null }
          }
        }),
      )
      if (controller.signal.aborted) return

      setReadings((previous) => {
        const next = { ...previous }
        for (const { item, place, current } of results) next[keyOf(place ?? item)] = current
        // A bare name keeps its own entry so a failed lookup is not repeated on every render.
        for (const { item } of results) if (typeof item === "string") next[item] ??= null
        return next
      })

      // Swap names saved by early versions for real places once they resolve.
      const resolved = new Map(results.filter(({ item, place }) => typeof item === "string" && place).map(({ item, place }) => [item, place]))
      if (resolved.size) update(saved.map((item) => resolved.get(item) ?? item))
    }

    loadMissing()
    return () => controller.abort()
  }, [saved, readings, update])

  const places = saved.filter((item) => typeof item !== "string")
  return {
    entries: places.map((place) => ({ place, current: readings[locationKey(place)] ?? null, loaded: locationKey(place) in readings })),
    has: (place) => places.some((item) => locationKey(item) === locationKey(place)),
    add: (place, index = saved.length) => {
      if (places.some((item) => locationKey(item) === locationKey(place))) return
      update([...saved.slice(0, index), place, ...saved.slice(index)])
    },
    remove: (place) => {
      const index = saved.findIndex((item) => keyOf(item) === locationKey(place))
      update(saved.filter((_, position) => position !== index))
      return index
    },
  }
}
