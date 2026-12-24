const localDay = (timestamp, timezoneOffset) =>
  new Date((timestamp + timezoneOffset) * 1000).toISOString().slice(0, 10)

const localHour = (timestamp, timezoneOffset) => new Date((timestamp + timezoneOffset) * 1000).getUTCHours()

/** Groups readings into local days. Pass the current reading first so today is always day one. */
export function processDailyForecast(items, timezoneOffset = 0) {
  const days = new Map()

  for (const item of items) {
    const key = localDay(item.dt, timezoneOffset)
    const day = days.get(key) || []
    day.push(item)
    days.set(key, day)
  }

  return [...days.values()].slice(0, 5).map((itemsForDay) => {
    const representative = itemsForDay.reduce((closest, item) =>
      Math.abs(localHour(item.dt, timezoneOffset) - 12) < Math.abs(localHour(closest.dt, timezoneOffset) - 12)
        ? item
        : closest,
    )

    return {
      ...representative,
      dailyMin: Math.min(...itemsForDay.map((item) => item.main.temp_min)),
      dailyMax: Math.max(...itemsForDay.map((item) => item.main.temp_max)),
      precipitationProbability: Math.max(...itemsForDay.map((item) => item.pop || 0)),
    }
  })
}
