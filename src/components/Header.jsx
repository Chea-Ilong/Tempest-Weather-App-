import { LocateFixed, Pause, Play } from "lucide-react"
import PlaceSearch from "./PlaceSearch"
import Segmented from "./ui/Segmented"

const UNITS = [
  { value: "metric", short: "°C", label: "Celsius" },
  { value: "imperial", short: "°F", label: "Fahrenheit" },
]

const Mark = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="currentColor">
    <path d="M11.4 11.5h1.2L13.3 23h-2.6Z" />
    {[8, 128, 248].map((angle) => (
      <path key={angle} d="M11.3 10c-.5-3.2-.1-6.6.7-9.5.8 2.9 1.2 6.3.7 9.5Z" transform={`rotate(${angle} 12 10)`} />
    ))}
  </svg>
)

const iconButton =
  "press grid size-[42px] shrink-0 place-items-center rounded-[10px] border border-white/15 bg-page/55 text-ink hover:bg-page/75"

export default function Header({ unit, onUnitChange, moving, onToggleMotion, recent, onSelect, onLocate, locating }) {
  return (
    <header className="relative z-30 mx-auto grid w-full max-w-[1240px] grid-cols-[1fr_auto] items-center gap-3 px-4 pt-4 sm:px-6 md:grid-cols-[1fr_minmax(280px,400px)_1fr] md:pt-6">
      <a href={import.meta.env.BASE_URL} className="on-sky flex w-max items-center gap-2 rounded-md font-display text-lg font-semibold">
        <Mark />
        Tempest
      </a>

      <div className="order-3 col-span-2 flex gap-2 md:order-none md:col-span-1">
        <PlaceSearch recent={recent} onSelect={onSelect} className="flex-1" />
        <button type="button" onClick={onLocate} disabled={locating} aria-label="Use my location" title="Use my location" className={iconButton}>
          <LocateFixed aria-hidden="true" size={18} strokeWidth={1.5} className={locating ? "breathe" : ""} />
        </button>
      </div>

      <div className="flex gap-2 justify-self-end">
        <button
          type="button"
          onClick={onToggleMotion}
          aria-label={moving ? "Pause animation" : "Play animation"}
          title={moving ? "Pause animation" : "Play animation"}
          className={iconButton}
        >
          {moving ? <Pause aria-hidden="true" size={18} strokeWidth={1.5} /> : <Play aria-hidden="true" size={18} strokeWidth={1.5} />}
        </button>
        <Segmented label="Temperature unit" options={UNITS} value={unit} onChange={onUnitChange} className="border border-white/15 bg-page/55" />
      </div>
    </header>
  )
}
