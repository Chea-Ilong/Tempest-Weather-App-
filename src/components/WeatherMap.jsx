import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import "../styles/map.css"
import { mapTileUrl } from "../lib/openweather"
import Segmented from "./ui/Segmented"

const LAYERS = [
  { value: "precipitation_new", label: "Rain", note: "Rain and snow intensity" },
  { value: "clouds_new", label: "Clouds", note: "Cloud cover" },
  { value: "pressure_new", label: "Pressure", note: "Pressure at sea level" },
  { value: "wind_new", label: "Wind", note: "Wind speed" },
  { value: "temp_new", label: "Temperature", note: "Air temperature" },
]
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

export default function WeatherMap({ lat, lon, moving }) {
  const nodeRef = useRef(null)
  const mapRef = useRef(null)
  const pinRef = useRef(null)
  const movingRef = useRef(moving)
  const [layer, setLayer] = useState(LAYERS[0].value)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    movingRef.current = moving
  }, [moving])

  useEffect(() => {
    // Wheel zoom stays off so scrolling the page never gets stuck on the map.
    const map = L.map(nodeRef.current, { scrollWheelZoom: false, center: [0, 0], zoom: 7 })
    map.attributionControl.setPrefix(false)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: ATTRIBUTION, maxZoom: 18, className: "map-base" }).addTo(map)
    pinRef.current = L.marker([0, 0], {
      icon: L.divIcon({ className: "map-pin", iconSize: [16, 16] }),
      interactive: false,
      keyboard: false,
    }).addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  const placedRef = useRef(false)
  useEffect(() => {
    pinRef.current.setLatLng([lat, lon])
    if (placedRef.current && movingRef.current) mapRef.current.flyTo([lat, lon], 7, { duration: 1.6 })
    else mapRef.current.setView([lat, lon], 7)
    placedRef.current = true
  }, [lat, lon])

  useEffect(() => {
    setFailed(false)
    const overlay = L.tileLayer(mapTileUrl(layer), {
      attribution: '&copy; <a href="https://openweathermap.org">OpenWeather</a>',
      maxZoom: 18,
      opacity: 0.8,
    })
      .on("tileerror", () => setFailed(true))
      .addTo(mapRef.current)
    return () => {
      overlay.remove()
    }
  }, [layer])

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] text-soft">{LAYERS.find(({ value }) => value === layer).note}</p>
        <div className="-mx-4 max-w-[100vw] overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <Segmented label="Map layer" options={LAYERS} value={layer} onChange={setLayer} className="w-max border border-line bg-card" />
        </div>
      </div>
      {failed && (
        <p role="alert" className="mt-3 text-sm text-alert">
          This layer did not load. Try another one
        </p>
      )}
      <div ref={nodeRef} role="region" aria-label="Weather map" className="isolate mt-4 h-[55vh] max-h-[520px] min-h-80 overflow-hidden rounded-2xl border border-line" />
    </div>
  )
}
