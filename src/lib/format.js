export const locationKey = ({ lat, lon }) => `${Number(lat).toFixed(4)},${Number(lon).toFixed(4)}`

export const locationLabel = ({ name, state, country }) =>
  [name, state, country]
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
