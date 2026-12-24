import { useEffect, useRef, useState } from "react"

const easeOut = (t) => 1 - (1 - t) ** 4

/** Eases a number toward `target` whenever it changes. Jumps straight there when `enabled` is false. */
export function useTween(target, { from = target, duration = 900, enabled = true } = {}) {
  const [value, setValue] = useState(from)
  const valueRef = useRef(from)

  useEffect(() => {
    const begin = valueRef.current
    const set = (next) => {
      valueRef.current = next
      setValue(next)
    }
    if (!enabled) {
      set(target)
      return
    }
    let frame = 0
    let started = 0
    const step = (now) => {
      started ||= now
      const progress = Math.min(1, (now - started) / duration)
      set(begin + (target - begin) * easeOut(progress))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, enabled])

  return value
}
