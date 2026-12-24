import { memo } from "react"
import { buildAstronomicalData } from "../lib/astronomy"
import { formatDuration, formatTime } from "../lib/format"
import { mod } from "../lib/math"
import MoonPhase from "./MoonPhase"
import SunPath from "./SunPath"
import Reveal from "./ui/Reveal"

export default memo(function Light({ weather, moving }) {
  const { sunrise, sunset } = weather.sys
  const { timezone, dt: now } = weather
  const astronomy = buildAstronomicalData(weather)
  const hasSunrise = Boolean(sunrise && sunset)
  const periods = [
    ["Morning blue hour", "bg-rain", astronomy.blueHourMorningStart, astronomy.blueHourMorningEnd],
    ["Morning golden hour", "bg-sun", astronomy.goldenMorningStart, astronomy.goldenMorningEnd],
    ["Evening golden hour", "bg-sun", astronomy.goldenEveningStart, astronomy.goldenEveningEnd],
    ["Evening blue hour", "bg-rain", astronomy.blueHourEveningStart, astronomy.blueHourEveningEnd],
  ]

  return (
    <Reveal aria-labelledby="light-heading" className="rounded-2xl border border-line bg-card">
      {(shown) => (
        <div className="grid lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 id="light-heading" className="font-display text-xl font-medium">
                Sun and light
              </h2>
              {hasSunrise && <p className="tabular text-sm text-soft">{formatDuration(mod(sunset - sunrise, 86_400))} of daylight</p>}
            </div>
            {hasSunrise ? (
              <div className="mt-6">
                <div className="mx-auto max-w-[520px]">
                  <SunPath {...{ now, sunrise, sunset, astronomy, timezone, shown, moving }} />
                </div>
                <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
                  {periods.map(([label, dot, start, end], index) => (
                    <li key={label} className="part flex min-h-12 items-center gap-3 border-t border-line py-2 text-[15px]" style={{ "--step": index }}>
                      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${dot}`} />
                      <span className="flex-1">
                        {label}
                        {now >= start && now <= end && <span className="ml-2 text-sm text-sun">Now</span>}
                      </span>
                      <span className="tabular text-right text-sm text-soft">
                        {formatTime(start, timezone)} to {formatTime(end, timezone)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-4 max-w-[44ch] text-[15px] leading-6 text-soft">
                {weather.weather[0].icon.endsWith("d")
                  ? "The sun stays above the horizon all day here, so there is no sunrise or sunset to show"
                  : "The sun stays below the horizon all day here, so there is no sunrise or sunset to show"}
              </p>
            )}
          </div>
          <MoonPhase
            phase={astronomy.moonPhase}
            illumination={astronomy.moonIllumination}
            name={astronomy.moonName}
            shown={shown}
            moving={moving}
            className="border-t border-line p-5 sm:p-6 lg:border-t-0 lg:border-l"
          />
        </div>
      )}
    </Reveal>
  )
})
