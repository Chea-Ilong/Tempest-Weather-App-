import { useTween } from "../hooks/useTween"
import { formatTime } from "../lib/format"
import { TAU, mod } from "../lib/math"
import { sunAngleAt } from "../lib/scene"

const WIDTH = 480
const HORIZON = 128
const REACH = 196
const RISE = 100
const DIP = 34

/** A point on the sun's daily loop: a tall arc above the horizon and a shallow one below. */
const pointAt = (angle) => {
  const height = Math.sin(angle)
  return [WIDTH / 2 - Math.cos(angle) * REACH, HORIZON - height * (height > 0 ? RISE : DIP)]
}

function arc(from, to) {
  const steps = 48
  return Array.from({ length: steps + 1 }, (_, index) => {
    const [x, y] = pointAt(from + ((to - from) * index) / steps)
    return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`
  }).join("")
}

/** The sun on its path for today, with golden and blue hour marked on the line. */
export default function SunPath({ now, sunrise, sunset, astronomy, timezone, shown, moving }) {
  const sun = { sunrise, sunset }
  const angle = useTween(shown ? sunAngleAt(now, sun) : 0, { from: 0, duration: 1800, enabled: moving })
  const [x, y] = pointAt(angle)
  const up = Math.sin(angle) > 0

  const span = (from, to) => {
    const begin = sunAngleAt(from, sun)
    return arc(begin, begin + mod(sunAngleAt(to, sun) - begin, TAU))
  }

  return (
    <svg
      viewBox={`0 0 ${WIDTH} 196`}
      role="img"
      aria-label={`Sunrise ${formatTime(sunrise, timezone)}, sunset ${formatTime(sunset, timezone)}. The sun is ${up ? "up" : "down"} now`}
      className="w-full"
    >
      <path d={arc(0, Math.PI)} fill="none" stroke="var(--color-faint)" strokeOpacity="0.55" strokeWidth="2" />
      <path d={arc(Math.PI, TAU)} fill="none" stroke="var(--color-faint)" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="2 6" />
      {up && <path d={arc(0, angle)} fill="none" stroke="var(--color-sun)" strokeWidth="2.5" strokeLinecap="round" />}
      {[
        [astronomy.goldenMorningStart, astronomy.goldenMorningEnd, "var(--color-sun)"],
        [astronomy.goldenEveningStart, astronomy.goldenEveningEnd, "var(--color-sun)"],
        [astronomy.blueHourMorningStart, astronomy.blueHourMorningEnd, "var(--color-rain)"],
        [astronomy.blueHourEveningStart, astronomy.blueHourEveningEnd, "var(--color-rain)"],
      ].map(([from, to, color]) => (
        <path key={from} d={span(from, to)} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
      ))}
      <line x1="8" x2={WIDTH - 8} y1={HORIZON} y2={HORIZON} stroke="var(--color-line)" strokeWidth="1.5" />
      <g transform={`translate(${x} ${y})`} opacity={up ? 1 : 0.6}>
        <circle r="17" fill="var(--color-card)" />
        <circle r="8" fill={up ? "var(--color-sun)" : "var(--color-soft)"} />
        {up && (
          <g className="wi-sun" style={{ transformBox: "fill-box", transformOrigin: "center" }} stroke="var(--color-sun)" strokeWidth="2" strokeLinecap="round">
            {Array.from({ length: 8 }, (_, index) => (
              <line key={index} x1="0" x2="0" y1="-12" y2="-15" transform={`rotate(${index * 45})`} />
            ))}
          </g>
        )}
      </g>
      {[
        [WIDTH / 2 - REACH, "Sunrise", sunrise],
        [WIDTH / 2 + REACH, "Sunset", sunset],
      ].map(([labelX, label, time]) => (
        <g key={label} textAnchor="middle">
          <text x={labelX} y={HORIZON + 42} className="fill-soft text-[13px]">
            {label}
          </text>
          <text x={labelX} y={HORIZON + 62} className="tabular fill-ink text-[15px] font-medium">
            {formatTime(time, timezone)}
          </text>
        </g>
      ))}
    </svg>
  )
}
