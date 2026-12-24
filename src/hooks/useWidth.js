import { useEffect, useRef, useState } from "react"

/** Tracks an element's content width, for charts that draw in real pixels. */
export function useWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const watching = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    watching.observe(ref.current)
    return () => watching.disconnect()
  }, [])

  return [ref, width]
}
