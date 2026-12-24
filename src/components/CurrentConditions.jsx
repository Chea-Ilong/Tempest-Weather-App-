import { Bookmark, BookmarkCheck, RotateCcw, Share2 } from "lucide-react"
import { countryName, degrees, formatDate, formatDegrees, formatTemperature, formatTime, formatWind, sentenceCase } from "../lib/format"
import Letters from "./ui/Letters"
import RollingNumber from "./ui/RollingNumber"
import WeatherIcon from "./WeatherIcon"

const button =
  "press inline-flex h-10 items-center gap-2 rounded-[10px] border border-white/15 bg-page/55 px-3 text-sm font-medium hover:bg-page/75"

/** The headline reading. Follows the timeline cursor, so it can describe any hour ahead. */
export default function CurrentConditions({ place, point, today, isNow, timezone, unit, saved, onToggleSaved, onShare, onReset }) {
  const region = [place.state, countryName(place.country)].filter((part) => part && part !== place.name).join(", ")
  return (
    <section aria-labelledby="place-name" className="on-sky">
      <h1 id="place-name" className="font-display text-[34px] leading-[1.1] font-medium text-balance sm:text-5xl sm:tracking-[-0.02em]">
        <Letters key={`${place.lat},${place.lon}`} text={place.name} />
      </h1>
      <p className="rise mt-2 text-[15px]" style={{ "--step": 3 }}>
        {region && <>{region}, </>}
        <span className="tabular">
          {formatDate(point.time, timezone, { weekday: "long", month: undefined, day: undefined })} {formatTime(point.time, timezone)}
        </span>
      </p>

      <div className="rise mt-6 flex items-center gap-3 sm:gap-5" style={{ "--step": 4 }}>
        <p className="font-display text-[112px] leading-none font-medium tracking-[-0.04em] sm:text-[152px]">
          <RollingNumber value={degrees(point.temp, unit)} suffix="°" label={formatTemperature(point.temp, unit)} />
        </p>
        <WeatherIcon conditionId={point.conditionId} icon={point.icon} className="size-16 sm:size-20" />
      </div>

      <div className="rise mt-3" style={{ "--step": 5 }}>
        <p className="text-xl font-medium sm:text-2xl">{sentenceCase(point.description)}</p>
        <p className="tabular mt-1 text-[15px]">
          Feels like {formatDegrees(point.feelsLike, unit)}, wind {formatWind(point.windSpeed, unit)}
        </p>
        {today && (
          <p className="tabular mt-1 text-[15px]">
            High {formatDegrees(today.dailyMax, unit)}, low {formatDegrees(today.dailyMin, unit)} today
          </p>
        )}
      </div>

      <div className="rise mt-5 flex flex-wrap gap-2 [text-shadow:none]" style={{ "--step": 6 }}>
        <button type="button" aria-pressed={saved} onClick={onToggleSaved} className={button}>
          {saved ? (
            <BookmarkCheck key="on" aria-hidden="true" size={18} strokeWidth={1.5} className="pop text-sun" />
          ) : (
            <Bookmark aria-hidden="true" size={18} strokeWidth={1.5} />
          )}
          {saved ? "Saved" : "Save"}
        </button>
        <button type="button" onClick={onShare} className={button}>
          <Share2 aria-hidden="true" size={18} strokeWidth={1.5} />
          Share
        </button>
        {!isNow && (
          <button type="button" onClick={onReset} className={`${button} pop`}>
            <RotateCcw aria-hidden="true" size={18} strokeWidth={1.5} />
            Back to now
          </button>
        )}
      </div>
    </section>
  )
}
