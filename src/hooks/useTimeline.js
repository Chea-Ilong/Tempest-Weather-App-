import { useCallback, useEffect, useState } from "react"
import { clamp } from "../lib/math"

const PLAY_SECONDS = 14

/** A cursor over the forecast that can be set by hand or played from start to end. */
export function useTimeline(points) {
  const start = points[0].time
  const end = points.at(-1).time
  const [time, setTime] = useState(start)
  const [playing, setPlaying] = useState(false)

  // New data for another place, or a refresh, puts the cursor back on now.
  const [loadedPoints, setLoadedPoints] = useState(points)
  if (loadedPoints !== points) {
    setLoadedPoints(points)
    setTime(start)
    setPlaying(false)
  }

  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    const step = (now) => {
      const seconds = Math.min(0.1, Math.max(0, now - last) / 1000)
      last = now
      setTime((previous) => Math.min(end, previous + (seconds * (end - start)) / PLAY_SECONDS))
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing, start, end])

  useEffect(() => {
    if (time >= end) setPlaying(false)
  }, [time, end])

  const seek = useCallback(
    (next) => {
      setPlaying(false)
      setTime(clamp(next, start, end))
    },
    [start, end],
  )

  const toggle = useCallback(() => {
    if (!playing && time >= end) setTime(start)
    setPlaying(!playing)
  }, [playing, time, start, end])

  return { time, start, end, playing, seek, toggle, isNow: time === start }
}
