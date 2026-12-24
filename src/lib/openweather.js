export const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const API_URL = "https://api.openweathermap.org"

const STATUS_MESSAGES = {
  401: "OpenWeather rejected the API key",
  404: "We could not find that place",
  429: "Too many requests to OpenWeather. Try again in a minute",
}

async function request(path, params, signal) {
  if (!API_KEY) {
    throw new Error("The weather API key is missing. Add VITE_OPENWEATHER_API_KEY to your .env file")
  }

  let response
  try {
    response = await fetch(`${API_URL}${path}?${new URLSearchParams({ ...params, appid: API_KEY })}`, { signal })
  } catch (caught) {
    if (caught.name === "AbortError") throw caught
    throw new Error("You appear to be offline. Check your connection and try again", { cause: caught })
  }

  if (!response.ok) throw new Error(STATUS_MESSAGES[response.status] ?? "Weather data is unavailable right now")
  return response.json()
}

const at = ({ lat, lon }) => ({ lat, lon, units: "metric" })

export const fetchCurrent = (place, signal) => request("/data/2.5/weather", at(place), signal)
export const fetchForecast = (place, signal) => request("/data/2.5/forecast", at(place), signal)
export const searchPlaces = (query, signal, limit = 5) => request("/geo/1.0/direct", { q: query, limit }, signal)

export async function placeAt({ lat, lon }, signal) {
  const [match] = await request("/geo/1.0/reverse", { lat, lon, limit: 1 }, signal)
  return match ?? null
}

export const mapTileUrl = (layer) => `https://tile.openweathermap.org/map/${layer}/{z}/{x}/{y}.png?appid=${API_KEY}`
