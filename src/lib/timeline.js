import { getMoonData } from "./astronomy.js"
import { angleDelta, clamp, lerp, mod } from "./math.js"
import { mixScenes, sceneFromPoint, seedFromPlace, sunAngleAt } from "./scene.js"

const RAD = Math.PI / 180

const toPoint = (item, hoursOfRain) => ({
  time: item.dt,
  temp: item.main.temp,
  feelsLike: item.main.feels_like,
  humidity: item.main.humidity,
  pressure: item.main.pressure,
  windSpeed: item.wind?.speed ?? 0,
  windGust: item.wind?.gust ?? item.wind?.speed ?? 0,
  windDeg: item.wind?.deg ?? 0,
  clouds: item.clouds?.all ?? 0,
  visibility: item.visibility ?? 10_000,
  rain: (item.rain?.[`${hoursOfRain}h`] ?? 0) / hoursOfRain,
  snow: (item.snow?.[`${hoursOfRain}h`] ?? 0) / hoursOfRain,
  conditionId: item.weather[0].id,
  description: item.weather[0].description,
  icon: item.weather[0].icon,
  chance: item.pop ?? 0,
})

export const currentPoint = (current) => toPoint(current, 1)

/** Joins the current reading and the next eight 3-hour forecasts into one line of points. */
export function buildTimeline(current, forecast) {
  const upcoming = forecast.filter(({ dt }) => dt > current.dt).slice(0, 8)
  const now = { ...currentPoint(current), chance: upcoming[0]?.pop ?? 0 }
  return [now, ...upcoming.map((item) => toPoint(item, 3))]
}

const BLENDED = ["temp", "feelsLike", "humidity", "pressure", "windSpeed", "windGust", "clouds", "visibility", "chance"]

function locate(points, time) {
  const next = points.findIndex((point) => point.time > time)
  if (next === -1) return [points.at(-1), points.at(-1), 0]
  if (next === 0) return [points[0], points[0], 0]
  const from = points[next - 1]
  const to = points[next]
  return [from, to, clamp((time - from.time) / (to.time - from.time))]
}

/** Weather at any moment on the timeline. Numbers blend, words come from the nearest point. */
export function samplePoint(points, time) {
  const [from, to, amount] = locate(points, time)
  const nearest = amount < 0.5 ? from : to
  const sampled = { ...nearest, time }
  for (const key of BLENDED) sampled[key] = lerp(from[key], to[key], amount)
  sampled.windDeg = mod(from.windDeg + (angleDelta(from.windDeg * RAD, to.windDeg * RAD) / RAD) * amount, 360)
  return sampled
}

/** The sky at any moment on the timeline. */
export function sampleScene(points, time, { sunrise, sunset, place }) {
  const [from, to, amount] = locate(points, time)
  const nearest = amount < 0.5 ? from : to
  return {
    ...mixScenes(sceneFromPoint(from), sceneFromPoint(to), amount),
    sunAngle: sunAngleAt(time, { sunrise, sunset, isDay: nearest.icon.endsWith("d") }),
    moonPhase: getMoonData(time).moonPhase,
    seed: seedFromPlace(place),
  }
}

/** The sky over a place right now, from a current reading alone. */
export function sceneFromCurrent(current, place) {
  return sampleScene([currentPoint(current)], current.dt, {
    sunrise: current.sys.sunrise,
    sunset: current.sys.sunset,
    place,
  })
}
