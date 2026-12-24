import { useEffect, useRef } from "react"
import { createSkyEngine } from "./engine"

/**
 * Fills its positioned parent with the live sky.
 * `ledge` is an element that rain should splash on, such as the forecast panel.
 */
export default function Sky({ scene, windDeg, settle, playing, ledge }) {
  const rootRef = useRef(null)
  const skyRef = useRef(null)
  const landRef = useRef(null)
  const engineRef = useRef(null)
  const firstScene = useRef(scene)
  const visibleRef = useRef(true)
  const playingRef = useRef(playing)

  useEffect(() => {
    const root = rootRef.current
    const engine = createSkyEngine({ skyCanvas: skyRef.current, landCanvas: landRef.current, scene: firstScene.current })
    engineRef.current = engine

    const sync = () => {
      if (playingRef.current && visibleRef.current && !document.hidden) engine.start()
      else engine.stop()
    }
    engine.sync = sync

    const measure = () => {
      const box = root.getBoundingClientRect()
      if (!box.width || !box.height) return
      engine.resize(box.width, box.height)
    }
    const resizing = new ResizeObserver(measure)
    resizing.observe(root)

    const watching = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting
      sync()
    })
    watching.observe(root)
    document.addEventListener("visibilitychange", sync)
    sync()

    return () => {
      resizing.disconnect()
      watching.disconnect()
      document.removeEventListener("visibilitychange", sync)
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!ledge) {
      engineRef.current?.setLedge(null)
      return
    }
    const measure = () => {
      const box = rootRef.current.getBoundingClientRect()
      const edge = ledge.getBoundingClientRect()
      engineRef.current?.setLedge({ left: edge.left - box.left + 12, right: edge.right - box.left - 12, top: edge.top - box.top })
    }
    // Its own size is not enough: text above it can push it down.
    const resizing = new ResizeObserver(measure)
    resizing.observe(ledge)
    resizing.observe(ledge.parentElement)
    for (const sibling of ledge.parentElement.children) resizing.observe(sibling)
    return () => resizing.disconnect()
  }, [ledge])

  useEffect(() => {
    playingRef.current = playing
    engineRef.current?.sync()
  }, [playing])

  useEffect(() => {
    engineRef.current?.setScene(scene, { windDeg, settle })
  }, [scene, windDeg, settle])

  return (
    <div ref={rootRef} aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <canvas ref={skyRef} className="absolute inset-0 size-full" />
      <canvas ref={landRef} className="absolute inset-0 size-full" />
    </div>
  )
}
