import test from "node:test"
import assert from "node:assert/strict"
import { smoothPath } from "./chart.js"
import { approachScene, defaultScene, sceneFromPoint, sunAngleAt, windAcross } from "./scene.js"
import { contrastWithWhite, skyPalette } from "./sky-palette.js"
import { buildTimeline, samplePoint, sampleScene } from "./timeline.js"

const near = (actual, expected, tolerance = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} is not close to ${expected}`)

const reading = (dt, { id = 800, temp = 20, deg = 270, ...rest } = {}) => ({
  dt,
  main: { temp, feels_like: temp, humidity: 50, pressure: 1010 },
  weather: [{ id, icon: "01d", description: "test" }],
  wind: { speed: 5, deg },
  clouds: { all: 10 },
  ...rest,
})
const sun = { sunrise: 6 * 3600, sunset: 18 * 3600 }

test("the sun angle follows sunrise, noon, sunset and midnight", () => {
  near(sunAngleAt(6 * 3600, sun), 0)
  near(sunAngleAt(12 * 3600, sun), Math.PI / 2)
  near(sunAngleAt(18 * 3600, sun), Math.PI)
  near(sunAngleAt(24 * 3600, sun), 1.5 * Math.PI)
  near(sunAngleAt((24 + 12) * 3600, sun), Math.PI / 2)
})

test("polar day and night work without a sunrise or sunset", () => {
  assert.ok(Math.sin(sunAngleAt(0, { sunrise: 0, sunset: 0, isDay: true })) > 0)
  assert.ok(Math.sin(sunAngleAt(0, { sunrise: 0, sunset: 0, isDay: false })) < 0)
})

test("conditions switch on the matching effects", () => {
  const scene = (id, extra) => sceneFromPoint(buildTimeline(reading(0, { id, ...extra }), [])[0])
  assert.equal(scene(800).rain, 0)
  assert.equal(scene(211).thunder, 1)
  assert.ok(scene(502, { rain: { "1h": 8 } }).rain > scene(500, { rain: { "1h": 0.3 } }).rain)
  assert.ok(scene(601).snow > 0 && scene(601).rain === 0)
  assert.ok(scene(741, { visibility: 200 }).fog > 0.9)
})

test("a westerly wind blows to the right and an easterly to the left", () => {
  assert.ok(windAcross(5, 270) > 0)
  assert.ok(windAcross(5, 90) < 0)
  assert.ok(Math.abs(windAcross(5, 0)) > 0)
})

test("the timeline starts now, skips past forecasts and covers a day", () => {
  const forecast = Array.from({ length: 12 }, (_, index) => reading(index * 10_800, { pop: 0.4 }))
  const points = buildTimeline(reading(100), forecast)
  assert.equal(points.length, 9)
  assert.equal(points[0].time, 100)
  assert.equal(points[1].time, 10_800)
  assert.equal(points[0].chance, 0.4)
})

test("samples between points blend numbers and turn the short way", () => {
  const points = buildTimeline(reading(0, { temp: 10, deg: 350 }), [reading(10_800, { temp: 20, deg: 10 })])
  const half = samplePoint(points, 5400)
  near(half.temp, 15)
  near(Math.sin((half.windDeg * Math.PI) / 180), 0)
  near(samplePoint(points, 999_999).temp, 20)
})

test("easing crosses sunrise without spinning backwards", () => {
  const current = { ...defaultScene(), sunAngle: 2 * Math.PI - 0.1 }
  approachScene(current, { ...current, sunAngle: 0.1 }, 0.5)
  near(current.sunAngle, 2 * Math.PI)
})

test("white text stays readable on the upper sky in every condition", () => {
  const place = { lat: 1, lon: 1 }
  for (const id of [211, 502, 601, 741, 800, 804]) {
    for (let hour = 0; hour < 24; hour += 0.5) {
      const time = hour * 3600
      const points = buildTimeline(reading(time, { id, clouds: { all: id === 800 ? 0 : 100 } }), [])
      const { zenith } = skyPalette(sampleScene(points, time, { ...sun, place }))
      assert.ok(contrastWithWhite(zenith) >= 4.5, `condition ${id} at ${hour}:00 is ${contrastWithWhite(zenith)}`)
    }
  }
})

test("smooth paths stay within the values they connect", () => {
  const path = smoothPath([{ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 20, y: 10 }, { x: 30, y: 0 }])
  const ys = path.match(/-?[\d.]+,-?[\d.]+/g).map((pair) => Number(pair.split(",")[1]))
  assert.ok(Math.max(...ys) <= 10 && Math.min(...ys) >= 0)
})
