import { formatTime } from "../weather"

const AstronomicalData = ({ astronomicalData, sunrise, sunset, timezoneOffset }) => {
  const now = Date.now() / 1000
  const active = (start, end) => now >= start && now <= end
  const periods = [
    {
      label: "Morning golden hour",
      start: astronomicalData.goldenMorningStart,
      end: astronomicalData.goldenMorningEnd,
      current: active(astronomicalData.goldenMorningStart, astronomicalData.goldenMorningEnd),
    },
    {
      label: "Evening golden hour",
      start: astronomicalData.goldenEveningStart,
      end: astronomicalData.goldenEveningEnd,
      current: active(astronomicalData.goldenEveningStart, astronomicalData.goldenEveningEnd),
    },
    {
      label: "Morning blue hour",
      start: astronomicalData.blueHourMorningStart,
      end: astronomicalData.blueHourMorningEnd,
      current: active(astronomicalData.blueHourMorningStart, astronomicalData.blueHourMorningEnd),
    },
    {
      label: "Evening blue hour",
      start: astronomicalData.blueHourEveningStart,
      end: astronomicalData.blueHourEveningEnd,
      current: active(astronomicalData.blueHourEveningStart, astronomicalData.blueHourEveningEnd),
    },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-950/15 p-4 text-center">
          <p className="text-sm text-blue-100">Sunrise</p>
          <p className="mt-1 text-xl font-bold">{formatTime(sunrise, timezoneOffset)}</p>
        </div>
        <div className="rounded-2xl bg-slate-950/15 p-4 text-center">
          <p className="text-sm text-blue-100">Sunset</p>
          <p className="mt-1 text-xl font-bold">{formatTime(sunset, timezoneOffset)}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {periods.map((period) => (
          <div key={period.label} className="rounded-2xl bg-slate-950/15 p-4">
            <p className="text-sm text-blue-100">{period.label}</p>
            <p className="mt-1 font-semibold">
              {formatTime(period.start, timezoneOffset)}–{formatTime(period.end, timezoneOffset)}
              {period.current && <span className="ml-2 rounded-full bg-amber-300 px-2 py-0.5 text-xs text-amber-950">Now</span>}
            </p>
          </div>
        ))}
      </div>

      <p className="rounded-2xl bg-slate-950/15 p-4 text-sm text-blue-100">
        {periods.some((period) => period.current)
          ? "The light is especially good for outdoor photography right now."
          : "Golden hour gives warm light; blue hour gives cooler, softer scenes."}
      </p>
    </div>
  )
}

export default AstronomicalData
