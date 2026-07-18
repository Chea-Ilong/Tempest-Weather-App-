import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

const layers = {
  precipitation_new: ["Precipitation", "Rain and snow intensity"],
  clouds_new: ["Clouds", "Cloud coverage"],
  pressure_new: ["Pressure", "Sea-level pressure"],
  wind_new: ["Wind", "Wind speed"],
  temp_new: ["Temperature", "Air temperature"],
}

const RadarView = ({ lat, lon, apiKey }) => {
  const nodeRef = useRef(null)
  const mapRef = useRef(null)
  const weatherLayerRef = useRef(null)
  const [mapType, setMapType] = useState("precipitation_new")
  const [error, setError] = useState("")

  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !apiKey || !nodeRef.current) {
      setError("The weather map is unavailable for this location.")
      return
    }

    const map = L.map(nodeRef.current, { scrollWheelZoom: false }).setView([lat, lon], 7)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map)
    L.circleMarker([lat, lon], {
      radius: 7,
      color: "#fff",
      fillColor: "#2563eb",
      fillOpacity: 1,
      weight: 3,
    })
      .addTo(map)
      .bindPopup("Forecast location")
    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      weatherLayerRef.current = null
    }
  }, [apiKey, lat, lon])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (weatherLayerRef.current) weatherLayerRef.current.remove()

    const layer = L.tileLayer(
      `https://tile.openweathermap.org/map/${mapType}/{z}/{x}/{y}.png?appid=${apiKey}`,
      { attribution: '&copy; <a href="https://openweathermap.org">OpenWeather</a>', maxZoom: 18, opacity: 0.72 },
    )
      .on("tileerror", () => setError("The selected weather layer could not be loaded."))
      .addTo(map)
    weatherLayerRef.current = layer
    setError("")
  }, [apiKey, lat, lon, mapType])

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2" aria-label="Weather map layer">
        {Object.entries(layers).map(([value, [label]]) => (
          <button
            key={value}
            type="button"
            aria-pressed={mapType === value}
            onClick={() => setMapType(value)}
            className={`min-h-10 rounded-full px-4 text-sm font-semibold ${
              mapType === value ? "bg-white text-blue-950" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mb-3 rounded-xl bg-red-950/40 p-3">{error}</p>}
      <div ref={nodeRef} className="h-[55vh] min-h-80 max-h-[520px] overflow-hidden rounded-2xl" />
      <p className="mt-3 text-sm text-blue-100">{layers[mapType][1]}. Scroll-wheel zoom is disabled to prevent accidental page traps.</p>
    </div>
  )
}

export default RadarView
