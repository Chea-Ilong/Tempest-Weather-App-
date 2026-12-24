export const locationKey = ({ lat, lon }) => `${Number(lat).toFixed(4)},${Number(lon).toFixed(4)}`

export const locationLabel = ({ name, state, country }) =>
  [name, state, countryName(country)]
    .filter(
      (value, index, values) =>
        value && values.findIndex((item) => String(item).toLowerCase() === String(value).toLowerCase()) === index,
    )
    .join(", ")

export function formatTime(timestamp, timezoneOffset = 0) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date((timestamp + timezoneOffset) * 1000))
}

export function formatDate(timestamp, timezoneOffset = 0, options = {}) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
    ...options,
  }).format(new Date((timestamp + timezoneOffset) * 1000))
}

export function formatTemperature(celsius, unit) {
  const value = unit === "imperial" ? (celsius * 9) / 5 + 32 : celsius
  return `${Math.round(value)}°${unit === "imperial" ? "F" : "C"}`
}

export function formatWind(metresPerSecond, unit) {
  const value = unit === "imperial" ? metresPerSecond * 2.23694 : metresPerSecond
  return `${Math.round(value)} ${unit === "imperial" ? "mph" : "m/s"}`
}

/** "PT" becomes "Portugal" in the visitor's language. */
export function countryName(code) {
  if (!code) return ""
  try {
    return new Intl.DisplayNames(undefined, { type: "region" }).of(code) ?? code
  } catch {
    return code
  }
}

const inUnit = (celsius, unit) => (unit === "imperial" ? (celsius * 9) / 5 + 32 : celsius)

/** Whole degrees without a unit letter, for places where the unit switch is already on screen. */
export const degrees = (celsius, unit) => Math.round(inUnit(celsius, unit)) + 0

export const formatDegrees = (celsius, unit) => `${degrees(celsius, unit)}°`.replace("-", "−")

export function formatHour(timestamp, timezoneOffset = 0) {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", timeZone: "UTC" }).format(
    new Date((timestamp + timezoneOffset) * 1000),
  )
}

export function formatDistance(metres, unit) {
  const value = unit === "imperial" ? metres / 1609.344 : metres / 1000
  return `${value < 10 ? Number(value.toFixed(1)) : Math.round(value)} ${unit === "imperial" ? "mi" : "km"}`
}

export function formatDuration(seconds) {
  const minutes = Math.round(seconds / 60)
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}

const COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"]
export const compassName = (deg) => COMPASS[Math.round((((deg % 360) + 360) % 360) / 45) % 8]

// Upper limit of each Beaufort force in m/s.
const BEAUFORT = [
  [0.5, "Calm"],
  [1.6, "Light air"],
  [3.4, "Light breeze"],
  [5.5, "Gentle breeze"],
  [8, "Moderate breeze"],
  [10.8, "Fresh breeze"],
  [13.9, "Strong breeze"],
  [17.2, "Near gale"],
  [20.8, "Gale"],
  [24.5, "Strong gale"],
  [28.5, "Storm"],
  [32.7, "Violent storm"],
]
export const beaufortName = (speed) => BEAUFORT.find(([limit]) => speed < limit)?.[1] ?? "Hurricane force"

export const sentenceCase = (text) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
