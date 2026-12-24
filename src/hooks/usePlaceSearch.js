import { useEffect, useState } from "react"
import { locationLabel } from "../lib/format"
import { searchPlaces } from "../lib/openweather"

const DELAY = 260
const IDLE = { status: "idle", places: [], message: "" }

/** Looks places up as the visitor types, dropping replies that arrive out of order. */
export function usePlaceSearch(query) {
  const [result, setResult] = useState(IDLE)
  const trimmed = query.trim()

  useEffect(() => {
    if (trimmed.length < 2) {
      setResult(IDLE)
      return
    }
    const controller = new AbortController()
    setResult((previous) => ({ ...previous, status: "loading", message: "" }))
    const timer = setTimeout(async () => {
      try {
        const matches = await searchPlaces(trimmed, controller.signal)
        const seen = new Set()
        const places = matches.filter((place) => {
          const label = locationLabel(place)
          return seen.has(label) ? false : seen.add(label)
        })
        setResult({ status: "done", places, message: places.length ? "" : `No places match “${trimmed}”` })
      } catch (caught) {
        if (caught.name !== "AbortError") setResult({ status: "error", places: [], message: caught.message })
      }
    }, DELAY)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [trimmed])

  return result
}
