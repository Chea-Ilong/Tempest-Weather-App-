import { Suspense, lazy, memo } from "react"
import { useShown } from "../hooks/useShown"

const WeatherMap = lazy(() => import("./WeatherMap"))

const Placeholder = () => <div className="breathe mt-[58px] h-[55vh] max-h-[520px] min-h-80 rounded-2xl bg-card" />

/** Holds the map back until it is nearly on screen, so its code and tiles load only when needed. */
export default memo(function MapSection({ lat, lon, moving }) {
  const [ref, near] = useShown("0px 0px 400px 0px")
  return (
    <section ref={ref} aria-labelledby="map-heading">
      <h2 id="map-heading" className="mb-3 font-display text-[28px] leading-[1.15] font-medium">
        Weather map
      </h2>
      {near ? (
        <Suspense fallback={<Placeholder />}>
          <WeatherMap lat={lat} lon={lon} moving={moving} />
        </Suspense>
      ) : (
        <Placeholder />
      )}
    </section>
  )
})
