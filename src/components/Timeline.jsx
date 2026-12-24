import { memo, useMemo, useRef } from "react"
import { Pause, Play } from "lucide-react"
import { useWidth } from "../hooks/useWidth"
import { linearScale, smoothPath } from "../lib/chart"
import { formatDegrees, formatHour, formatTemperature, formatTime } from "../lib/format"
import { mod } from "../lib/math"
import { samplePoint } from "../lib/timeline"
import WeatherIcon from "./WeatherIcon"

const HEIGHT = 176
const TOP = 74
const BOTTOM = 124
const BAR_BASE = 150
const BAR_MAX = 24
const DAY = 86_400
const STEP = 30 * 60

/** Spans of night inside the chart, so the light on the sky and the chart agree. */
function nightSpans(start, end, sunrise, sunset) {
  if (!sunrise || !sunset) return []
  const nightLength = DAY - mod(sunset - sunrise, DAY)
  const spans = []
  for (let from = sunset - 2 * DAY; from < end; from += DAY) {
    const span = [Math.max(start, from), Math.min(end, from + nightLength)]
    if (span[1] > span[0]) spans.push(span)
  }
  return spans
}

const Plot = memo(function Plot({ points, width, x, y, unit, timezone, sunrise, sunset }) {
  const line = points.map((point) => ({ x: x(point.time), y: y(point.temp) }))
  const path = smoothPath(line)
  const barWidth = Math.min(28, (width / points.length) * 0.42)
  const icon = width < 560 ? 24 : 30
  // Minutes before a forecast hour, "Now" and that hour share a spot. Now keeps the labels.
  const crowded = line[1].x - line[0].x < (width < 560 ? 38 : 48)

  return (
    <svg width={width} height={HEIGHT} aria-hidden="true" className="block overflow-visible">
      {nightSpans(points[0].time, points.at(-1).time, sunrise, sunset).map(([from, to]) => (
        <rect key={from} className="rise" x={x(from)} y={0} width={x(to) - x(from)} height={BAR_BASE} rx={8} fill="rgb(132 168 224 / 0.07)" />
      ))}
      <path d={path} pathLength={1} className="draw" fill="none" stroke="var(--color-sun)" strokeWidth={2.5} strokeLinecap="round" />
      {points.map((point, index) => (
        <g key={point.time}>
          {!(crowded && index === 1) && (
            <>
              <svg x={line[index].x - icon / 2} y={2} width={icon} height={icon} viewBox="0 0 32 32" className="overflow-visible">
                <g className="rise" style={{ "--step": index }}>
                  <WeatherIcon conditionId={point.conditionId} icon={point.icon} className="" width={32} height={32} />
                </g>
              </svg>
              <text x={line[index].x} y={line[index].y - 12} textAnchor="middle" className="rise tabular fill-ink text-[13px] font-medium" style={{ "--step": index }}>
                {formatDegrees(point.temp, unit)}
              </text>
              <text x={line[index].x} y={HEIGHT - 6} textAnchor="middle" className="tabular fill-soft text-xs">
                {index === 0 ? "Now" : formatHour(point.time, timezone)}
              </text>
            </>
          )}
          {point.chance >= 0.05 && (
            <rect
              className="bar-rise"
              style={{ "--step": index }}
              x={line[index].x - barWidth / 2}
              y={BAR_BASE - point.chance * BAR_MAX}
              width={barWidth}
              height={point.chance * BAR_MAX}
              rx={3}
              fill="var(--color-rain)"
              opacity={0.75}
            />
          )}
        </g>
      ))}
    </svg>
  )
})

/**
 * The next 24 hours as a chart you can drag through. Moving the cursor changes
 * the headline reading and the sky behind it.
 */
export default function Timeline({ points, timeline, unit, timezone, sunrise, sunset }) {
  const [boxRef, width] = useWidth()
  const dragging = useRef(false)
  const { time, start, end, playing, seek, toggle } = timeline
  const edge = width < 560 ? 18 : 28

  const x = useMemo(() => linearScale([start, end], [edge, Math.max(edge, width - edge)]), [start, end, edge, width])
  const y = useMemo(() => {
    const temps = points.map(({ temp }) => temp)
    const middle = (Math.min(...temps) + Math.max(...temps)) / 2
    // A nearly flat day should look nearly flat, so the axis never spans less than 6 degrees.
    const half = Math.max(3, (Math.max(...temps) - Math.min(...temps)) / 2)
    return linearScale([middle - half, middle + half], [BOTTOM, TOP])
  }, [points])

  const point = samplePoint(points, time)
  const cursor = x(time)

  const seekTo = (event) => {
    const box = boxRef.current.getBoundingClientRect()
    const ratio = (event.clientX - box.left - edge) / (width - edge * 2)
    seek(start + ratio * (end - start))
  }

  const onKeyDown = (event) => {
    const moves = {
      ArrowRight: time + STEP,
      ArrowUp: time + STEP,
      ArrowLeft: time - STEP,
      ArrowDown: time - STEP,
      PageUp: time + 6 * STEP,
      PageDown: time - 6 * STEP,
      Home: start,
      End: end,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    seek(moves[event.key])
  }

  return (
    <section aria-labelledby="hours-heading">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id="hours-heading" className="font-medium">
            Next 24 hours
          </h2>
          <p className="mt-0.5 text-[13px] text-soft">Drag to see the sky change. Bars show the chance of rain or snow</p>
        </div>
        <button
          type="button"
          onClick={toggle}
          className="press inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-ink px-4 text-sm font-medium text-page hover:bg-white"
        >
          {playing ? <Pause aria-hidden="true" size={16} strokeWidth={1.5} /> : <Play aria-hidden="true" size={16} strokeWidth={1.5} />}
          {playing ? "Pause" : "Play the day"}
        </button>
      </div>

      <div
        ref={boxRef}
        role="slider"
        tabIndex={0}
        aria-label="Time of forecast"
        aria-valuemin={0}
        aria-valuemax={Math.round((end - start) / 60)}
        aria-valuenow={Math.round((time - start) / 60)}
        aria-valuetext={`${formatTime(time, timezone)}, ${formatTemperature(point.temp, unit)}, ${point.description}`}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          dragging.current = true
          event.currentTarget.setPointerCapture(event.pointerId)
          seekTo(event)
        }}
        onPointerMove={(event) => dragging.current && seekTo(event)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        className="relative mt-4 cursor-ew-resize touch-pan-y rounded-lg select-none"
        style={{ height: HEIGHT }}
      >
        {width > 0 && (
          <>
            <Plot key={`${start},${points.length}`} {...{ points, width, x, y, unit, timezone, sunrise, sunset }} />
            <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 will-change-transform" style={{ transform: `translateX(${cursor}px)` }}>
              <span className="absolute -left-px block w-0.5 rounded-full bg-ink/70" style={{ top: y(point.temp), height: BAR_BASE - y(point.temp) }} />
              <span className="absolute -left-2 size-4 rounded-full border-[3px] border-card bg-ink" style={{ top: y(point.temp) - 8 }} />
            </div>
          </>
        )}
      </div>
    </section>
  )
}
