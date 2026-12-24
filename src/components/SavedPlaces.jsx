import { X } from "lucide-react"
import { degrees, formatDegrees, formatTemperature, formatTime, locationKey, sentenceCase } from "../lib/format"
import { skyGradient } from "../lib/sky-palette"
import { sceneFromCurrent } from "../lib/timeline"
import Reveal from "./ui/Reveal"
import RollingNumber from "./ui/RollingNumber"
import WeatherIcon from "./WeatherIcon"

function SavedPlace({ place, current, loaded, unit, step, onSelect, onRemove }) {
  // Each card is a small still of the sky over that place.
  const background = current ? skyGradient(sceneFromCurrent(current, place)) : undefined
  return (
    <li className="part group relative overflow-hidden rounded-2xl bg-card" style={{ "--step": Math.min(step, 5), background }}>
      <button
        type="button"
        onClick={() => onSelect(place)}
        className="press flex min-h-40 w-full flex-col justify-between bg-page/20 p-5 text-left hover:bg-page/5 focus-visible:-outline-offset-4"
      >
        <span className="on-sky block pr-10">
          <span className="block truncate text-lg font-medium">{place.name}</span>
          <span className="tabular block text-sm">
            {current ? `${formatTime(current.dt, current.timezone)}, ${sentenceCase(current.weather[0].description)}` : loaded ? "Weather unavailable" : "Loading"}
          </span>
        </span>
        {current && (
          <span className="on-sky flex items-end justify-between">
            <span className="font-display text-5xl font-medium tracking-[-0.02em]">
              <RollingNumber value={degrees(current.main.temp, unit)} suffix="°" label={formatTemperature(current.main.temp, unit)} />
            </span>
            <WeatherIcon conditionId={current.weather[0].id} icon={current.weather[0].icon} className="size-12" />
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={() => onRemove(place)}
        aria-label={`Remove ${place.name}`}
        title="Remove"
        className="press absolute top-3 right-3 grid size-9 place-items-center rounded-[10px] bg-page/35 hover:bg-page/65"
      >
        <X aria-hidden="true" size={16} strokeWidth={1.5} />
      </button>
    </li>
  )
}

export default function SavedPlaces({ entries, unit, onSelect, onRemove }) {
  if (entries.length === 0) return null
  const temps = entries.filter(({ current }) => current).map(({ current }) => current.main.temp)
  return (
    <Reveal aria-labelledby="saved-heading">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="saved-heading" className="font-display text-[28px] leading-[1.15] font-medium">
          Saved places
        </h2>
        {temps.length > 1 && (
          <p className="tabular text-sm text-soft">
            {formatDegrees(Math.min(...temps), unit)} to {formatDegrees(Math.max(...temps), unit)}
          </p>
        )}
      </div>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry, index) => (
          <SavedPlace key={locationKey(entry.place)} {...entry} step={index} unit={unit} onSelect={onSelect} onRemove={onRemove} />
        ))}
      </ul>
    </Reveal>
  )
}
