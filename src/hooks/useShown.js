import { useEffect, useRef, useState } from "react"

/** Turns true the first time an element scrolls into view, and stays true. */
export function useShown(margin = "0px 0px -12% 0px") {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (shown) return
    const watching = new IntersectionObserver(([entry]) => entry.isIntersecting && setShown(true), { rootMargin: margin })
    watching.observe(ref.current)
    return () => watching.disconnect()
  }, [shown, margin])

  return [ref, shown]
}
