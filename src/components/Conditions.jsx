import { memo } from "react"
import { dewPoint } from "../lib/astronomy"
import { beaufortName, compassName, formatDegrees, formatDistance, formatWind } from "../lib/format"
import { clamp } from "../lib/math"
import Reveal from "./ui/Reveal"

const TICKS = Array.from({ length: 36 }, (_, index) => index * 10)

/** A vane that swings to the wind's bearing and wavers more the harder it gusts. */
function WindVane({ speed, gust, deg, shown }) {
  const force = clamp(speed / 20)
  const style = {
    "--waver": `${(1 + clamp((gust - speed) / 8) * 6 + force * 3).toFixed(1)}deg`,
    "--pace": `${(6 - force * 3.6).toFixed(1)}s`,
  }
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className="size-36 shrink-0 sm:size-40">
      {TICKS.map((angle) => (
        <line
          key={angle}
          x1="80"
          x2="80"
          y1="8"
          y2={angle % 90 === 0 ? 17 : 12}
          stroke={angle % 90 === 0 ? "var(--color-soft)" : "var(--color-faint)"}
          strokeOpacity={angle % 90 === 0 ? 1 : 0.5}
          strokeWidth="1.5"
          strokeLinecap="round"
          transform={`rotate(${angle} 80 80)`}
        />
      ))}
      {[["N", 80, 32], ["E", 131, 85], ["S", 80, 137], ["W", 29, 85]].map(([name, x, y]) => (
        <text key={name} x={x} y={y} textAnchor="middle" className="fill-soft text-[13px]">
          {name}
        </text>
      ))}
      <g className="needle" style={{ transformOrigin: "80px 80px", transform: `rotate(${shown ? deg + 180 : deg + 60}deg)` }}>
        <g className="waver" style={{ ...style, transformOrigin: "80px 80px" }}>
          <line className="wind-dash" style={{ "--pace": `${(2.6 - force * 2).toFixed(2)}s` }} x1="80" x2="80" y1="42" y2="122" stroke="var(--color-faint)" strokeWidth="2" strokeLinecap="round" />
          <path d="M80 38 91 62 80 56 69 62Z" fill="var(--color-sun)" />
        </g>
      </g>
    </svg>
  )
}

export default memo(function Conditions({ point, unit, className = "" }) {
  const details = [
    ["Humidity", `${Math.round(point.humidity)}%`],
    ["Dew point", formatDegrees(dewPoint(point.temp, point.humidity), unit)],
    ["Pressure", `${Math.round(point.pressure)} hPa`],
    ["Visibility", formatDistance(point.visibility, unit)],
    ["Cloud cover", `${Math.round(point.clouds)}%`],
  ]
  return (
    <Reveal aria-labelledby="conditions-heading" className={`rounded-2xl border border-line bg-card p-5 sm:p-6 ${className}`}>
      {(shown) => (
        <>
          <h2 id="conditions-heading" className="font-display text-xl font-medium">
            Right now
          </h2>
          <div className="mt-4 flex items-center gap-5">
            <WindVane speed={point.windSpeed} gust={point.windGust} deg={point.windDeg} shown={shown} />
            <div>
              <p className="tabular font-display text-[32px] leading-none font-medium">{formatWind(point.windSpeed, unit)}</p>
              <p className="mt-2 text-[15px]">{beaufortName(point.windSpeed)}</p>
              <p className="mt-1 text-sm text-soft">
                From the {compassName(point.windDeg)}
                {point.windGust > point.windSpeed + 1 && <>, gusts to {formatWind(point.windGust, unit)}</>}
              </p>
            </div>
          </div>
          <dl className="mt-4">
            {details.map(([label, value], index) => (
              <div key={label} className="part flex h-10 items-center justify-between border-t border-line text-[15px]" style={{ "--step": index }}>
                <dt className="text-soft">{label}</dt>
                <dd className="tabular font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Reveal>
  )
})
