import { useEffect, useState } from "react"
import { readStorage, writeStorage } from "../lib/storage"

const KEY = "motion"
const prefersLess = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Whether ambient motion runs. Follows the system setting until the visitor chooses. */
export function useMotion() {
  const [moving, setMoving] = useState(() => {
    const saved = readStorage(KEY, null)
    return typeof saved === "boolean" ? saved : !prefersLess()
  })

  useEffect(() => {
    document.documentElement.dataset.motion = moving ? "on" : "off"
  }, [moving])

  const toggle = () => {
    writeStorage(KEY, !moving)
    setMoving(!moving)
  }

  return [moving, toggle]
}
