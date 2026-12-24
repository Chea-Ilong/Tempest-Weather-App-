import { angleDelta, clamp, lerp, mod, smoothstep } from "./math.js"

const DAY = 86_400

/**
 * Where the sun is in its daily loop, in radians:
 * 0 is sunrise, π/2 midday, π sunset and 3π/2 the middle of the night.
 * Sunrise and sunset are reused for neighbouring days, which is accurate to a few minutes.
 */
export function sunAngleAt(time, { sunrise, sunset, isDay }) {
  // OpenWeather sends 0 for both during polar day and polar night.
  if (!sunrise || !sunset) return isDay ? Math.PI / 2 : (3 * Math.PI) / 2
  const dayLength = mod(sunset - sunrise, DAY)
  const elapsed = mod(time - sunrise, DAY)
  return elapsed < dayLength
    ? (Math.PI * elapsed) / dayLength
    : Math.PI + (Math.PI * (elapsed - dayLength)) / (DAY - dayLength)
}

const group = (conditionId) => Math.floor(conditionId / 100)

/** Precipitation strength from 0 to 1 for a rate in mm/h. Light rain still has to be visible. */
const strength = (rate, floor) => clamp(floor + Math.sqrt(Math.max(0, rate)) / 3.4)

/** Turns one timeline point into the continuous numbers the sky renderer draws from. */
export function sceneFromPoint(point) {
  const kind = group(point.conditionId)
  const isSleet = point.conditionId >= 611 && point.conditionId <= 616
  const thunder = kind === 2 ? 1 : 0

  let rain = 0
  if (kind === 2 || kind === 5) rain = strength(point.rain, 0.22)
  else if (kind === 3) rain = strength(point.rain, 0.12) * 0.7
  else if (isSleet) rain = 0.25

  const snow = kind === 6 ? strength(point.snow, 0.3) * (isSleet ? 0.5 : 1) : 0
  const haze = 1 - smoothstep(400, 9000, point.visibility)
  const fog = kind === 7 ? Math.max(0.55, haze) : haze * 0.7
  const cloud = Math.max(point.clouds / 100, rain > 0 || snow > 0 ? 0.72 : 0, thunder * 0.92)

  return {
    cloud: clamp(cloud),
    rain,
    snow,
    fog: clamp(fog),
    thunder,
    windSpeed: point.windSpeed,
    // Wind direction is where it blows from. Facing north, a westerly moves things to the right.
    windX: windAcross(point.windSpeed, point.windDeg),
    frost: 1 - smoothstep(-2, 2, point.temp),
  }
}

/** Sideways wind in the scene. Head-on wind keeps a little drift so the sky never looks frozen. */
export function windAcross(speed, degrees) {
  const across = -Math.sin((degrees * Math.PI) / 180)
  const direction = across < 0 ? -1 : 1
  return speed * direction * Math.max(0.35, Math.abs(across))
}

export function mixScenes(from, to, amount) {
  const mixed = {}
  for (const key of Object.keys(from)) mixed[key] = lerp(from[key], to[key], amount)
  return mixed
}

/** The scene shown before a place is chosen: fair weather at the visitor's own time of day. */
export function defaultScene(date = new Date()) {
  const hours = date.getHours() + date.getMinutes() / 60
  return {
    cloud: 0.42,
    rain: 0,
    snow: 0,
    fog: 0,
    thunder: 0,
    windSpeed: 4,
    windX: 3.4,
    frost: 0,
    sunAngle: sunAngleAt(hours * 3600, { sunrise: 6 * 3600, sunset: 19 * 3600 }),
    moonPhase: 0.36,
    seed: 7,
  }
}

export const seedFromPlace = ({ lat, lon }) => Math.abs(Math.round(lat * 971 + lon * 7919)) + 1

/** Moves an eased scene toward its target. The sun takes the short way round its circle. */
export function approachScene(current, target, amount) {
  for (const key of Object.keys(target)) {
    if (key === "seed") current.seed = target.seed
    else if (key === "sunAngle") current.sunAngle += angleDelta(current.sunAngle, target.sunAngle) * amount
    else current[key] = lerp(current[key], target[key], amount)
  }
  return current
}
