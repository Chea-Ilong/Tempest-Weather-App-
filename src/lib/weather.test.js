import test from "node:test"
import assert from "node:assert/strict"
import { getActivityPlan } from "./activities.js"
import { getMoonPhasePath } from "./astronomy.js"
import { processDailyForecast } from "./forecast.js"
import { formatTemperature, formatWind } from "./format.js"

const forecast = (timestamp, temp, min = temp, max = temp) => ({
  dt: timestamp,
  main: { temp, temp_min: min, temp_max: max },
  pop: temp / 100,
})

test("daily forecasts use local noon and aggregate the day's range", () => {
  const midnight = Date.UTC(2026, 6, 19) / 1000
  const result = processDailyForecast([
    forecast(midnight, 20, 18, 21),
    forecast(midnight + 12 * 3600, 27, 25, 29),
    forecast(midnight + 24 * 3600, 22),
  ])

  assert.equal(result[0].main.temp, 27)
  assert.equal(result[0].dailyMin, 18)
  assert.equal(result[0].dailyMax, 29)
  assert.equal(result.length, 2)
})

test("forecast days respect the location timezone", () => {
  const lateUtc = Date.UTC(2026, 6, 19, 23) / 1000
  const result = processDailyForecast([forecast(lateUtc, 20), forecast(lateUtc + 24 * 3600, 21)], 2 * 3600)
  assert.equal(result.length, 2)
})

test("display units convert without another API request", () => {
  assert.equal(formatTemperature(0, "imperial"), "32°F")
  assert.equal(formatWind(10, "imperial"), "22 mph")
})

test("moon SVG paths cover the complete cycle", () => {
  const phases = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875]
  const paths = phases.map((phase) => getMoonPhasePath(phase))

  assert.equal(new Set(paths).size, phases.length)
  assert.match(paths[2], /L 64 14/)
  assert.match(paths[6], /L 64 14/)
})

test("activity plans prioritize safety and useful outdoor options", () => {
  const weather = (id, temp = 24, wind = 2) => ({
    main: { temp, feels_like: temp, humidity: 60 },
    weather: [{ id, icon: "01d" }],
    wind: { speed: wind },
  })

  const storm = getActivityPlan(weather(211))
  const clear = getActivityPlan(weather(800))

  assert.equal(storm.status, "indoors")
  assert.equal(storm.outdoor.length, 0)
  assert.equal(clear.status, "great")
  assert.equal(clear.outdoor.length, 3)
})

test("today includes the current reading, even when every forecast is for tomorrow", () => {
  const lateEvening = Date.UTC(2026, 6, 19, 22, 30) / 1000
  const days = processDailyForecast([forecast(lateEvening, 24), forecast(lateEvening + 2.5 * 3600, 17)])
  assert.equal(days.length, 2)
  assert.equal(days[0].dailyMax, 24)
  assert.equal(days[1].dailyMax, 17)
})
