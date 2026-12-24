import { memo } from "react"
import { linearScale } from "../lib/chart"
import { formatDate, formatDegrees, sentenceCase } from "../lib/format"
import Reveal from "./ui/Reveal"
import WeatherIcon from "./WeatherIcon"

const isSnow = (day) => Math.floor(day.weather[0].id / 100) === 6

/** Five days with each day's range drawn on one shared temperature scale. */
export default memo(function DailyForecast({ days, unit, timezone, className = "" }) {
  const lowest = Math.min(...days.map(({ dailyMin }) => dailyMin))
  const highest = Math.max(...days.map(({ dailyMax }) => dailyMax))
  const scale = linearScale([lowest, highest], [0, 100])

  return (
    <Reveal aria-labelledby="days-heading" className={`flex flex-col rounded-2xl border border-line bg-card p-5 sm:p-6 ${className}`}>
      <h2 id="days-heading" className="font-display text-xl font-medium">
        Next 5 days
      </h2>
      <ol className="mt-3 grid flex-1 auto-rows-fr">
        {days.map((day, index) => {
          const from = scale(day.dailyMin)
          const to = Math.max(from + 6, scale(day.dailyMax))
          const chance = Math.round(day.precipitationProbability * 100)
          return (
            <li
              key={day.dt}
              className="part grid min-h-16 grid-cols-[56px_32px_1fr] items-center gap-x-3 border-line not-last:border-b sm:grid-cols-[56px_32px_minmax(0,148px)_1fr] sm:gap-x-4"
              style={{ "--step": index }}
            >
              <h3 className="font-medium">{index === 0 ? "Today" : formatDate(day.dt, timezone, { month: undefined, day: undefined })}</h3>
              <WeatherIcon conditionId={day.weather[0].id} icon={day.weather[0].icon} />
              <p className="hidden text-sm leading-5 text-soft sm:block">
                {sentenceCase(day.weather[0].description)}
                {chance > 10 && <span className="tabular block text-rain">{chance}% chance of {isSnow(day) ? "snow" : "rain"}</span>}
              </p>
              <div className="tabular flex items-center gap-3 text-[15px]">
                <span className="w-9 text-right text-soft">
                  <span className="sr-only">Low </span>
                  {formatDegrees(day.dailyMin, unit)}
                </span>
                <span aria-hidden="true" className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-raised">
                  <span
                    className="grow absolute inset-y-0 origin-left rounded-full bg-sun"
                    style={{ left: `${Math.min(from, 94)}%`, width: `${Math.min(to, 100) - Math.min(from, 94)}%`, "--step": index }}
                  />
                </span>
                <span className="w-9 font-medium">
                  <span className="sr-only">High </span>
                  {formatDegrees(day.dailyMax, unit)}
                </span>
              </div>
            </li>
          )
        })}
      </ol>
    </Reveal>
  )
})
