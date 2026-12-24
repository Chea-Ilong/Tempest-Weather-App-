import { clamp, lerp, smoothstep } from "./math.js"

const hex = (value) => [1, 3, 5].map((start) => parseInt(value.slice(start, start + 2), 16) / 255)
export const mixColor = (from, to, amount) => from.map((channel, index) => lerp(channel, to[index], amount))
export const toCss = (color, alpha = 1) =>
  `rgb(${color.map((channel) => Math.round(clamp(channel) * 255)).join(" ")} / ${alpha})`

/** The page background. The nearest hill is painted in it so the scene runs into the page. */
export const PAGE = hex("#0c1016")

// Colours by height of the sun, from -1 (middle of the night) to 1 (midday).
const KEYS = [
  { at: -0.45, zenith: "#070b17", mid: "#0d1730", horizon: "#1d2c4a", lit: "#3a4867", shade: "#0c1222", sun: "#ff9a5c" },
  { at: -0.16, zenith: "#101a35", mid: "#2a3a60", horizon: "#8a6470", lit: "#7c6a80", shade: "#1a2038", sun: "#ff8a4c" },
  { at: 0.03, zenith: "#203a66", mid: "#5c6a90", horizon: "#f09a62", lit: "#ffb88a", shade: "#544f70", sun: "#ffb066" },
  { at: 0.24, zenith: "#275a92", mid: "#5a8cb8", horizon: "#e8cfa6", lit: "#ffe6c4", shade: "#7189a6", sun: "#ffe0a0" },
  { at: 0.6, zenith: "#1f5f9f", mid: "#4688c2", horizon: "#b4d6e8", lit: "#ffffff", shade: "#86a3be", sun: "#fff4d6" },
].map(({ at, ...colors }) => ({
  at,
  colors: Object.fromEntries(Object.entries(colors).map(([name, value]) => [name, hex(value)])),
}))

const OVERCAST = {
  zenith: hex("#4a5a6b"),
  mid: hex("#6d7e8e"),
  horizon: hex("#a4b0b9"),
  lit: hex("#b9c3cb"),
  shade: hex("#5b6977"),
}
const STORM = hex("#27313d")
const LAND_DAY = hex("#2c4a45")
const LAND_NIGHT = hex("#0f1826")
const SNOW_DAY = hex("#c9d6de")
const SNOW_NIGHT = hex("#33425a")

function keyColors(elevation) {
  const next = KEYS.findIndex(({ at }) => at >= elevation)
  if (next === 0) return KEYS[0].colors
  if (next === -1) return KEYS.at(-1).colors
  const from = KEYS[next - 1]
  const to = KEYS[next]
  const amount = smoothstep(from.at, to.at, elevation)
  return Object.fromEntries(
    Object.keys(from.colors).map((name) => [name, mixColor(from.colors[name], to.colors[name], amount)]),
  )
}

/** Every colour the renderer needs for a scene, as sRGB [r, g, b] triples from 0 to 1. */
export function skyPalette({ sunAngle, cloud, rain, snow, fog, thunder, frost }) {
  const elevation = Math.sin(sunAngle)
  const daylight = smoothstep(-0.22, 0.3, elevation)
  const base = keyColors(elevation)
  const overcast = Math.max(smoothstep(0.45, 1, cloud) * 0.88, fog * 0.8)
  const gloom = clamp(thunder * 0.62 + rain * 0.28)
  const light = lerp(0.2, 1, daylight)

  const sky = (name) => {
    const grey = OVERCAST[name].map((channel) => channel * light)
    const stormy = STORM.map((channel) => channel * lerp(0.35, 1, daylight))
    return mixColor(mixColor(base[name], grey, overcast), stormy, gloom)
  }

  const horizon = sky("horizon")
  const bare = mixColor(LAND_NIGHT, LAND_DAY, daylight)
  const white = mixColor(SNOW_NIGHT, SNOW_DAY, daylight)
  const cover = clamp(snow + frost * snow) * 0.75

  return {
    zenith: sky("zenith"),
    mid: sky("mid"),
    horizon,
    lit: sky("lit"),
    shade: sky("shade"),
    sun: base.sun,
    daylight,
    stars: (1 - smoothstep(-0.3, 0.02, elevation)) * (1 - overcast),
    // Far ridges take on the colour of the air in front of them.
    // Snow lies thinner on the near slope, which keeps the ridges apart.
    ridges: [0.62, 0.36, 0.14].map((air, index) =>
      mixColor(mixColor(bare, white, cover * (1 - index * 0.24)), horizon, air),
    ),
    trees: [0.62, 0.4, 0.12].map((air) => mixColor(mixColor(bare, LAND_NIGHT, 0.3), horizon, air)),
  }
}

/** A still version of the sky for small surfaces such as saved places. */
export function skyGradient(scene) {
  const { zenith, mid, horizon } = skyPalette(scene)
  return `linear-gradient(180deg, ${toCss(zenith)} 0%, ${toCss(mid)} 62%, ${toCss(horizon)} 135%)`
}

const linear = (channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
export function contrastWithWhite(color) {
  const [r, g, b] = color.map(linear)
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}
