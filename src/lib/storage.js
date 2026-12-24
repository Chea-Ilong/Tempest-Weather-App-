export function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable in private browsing; the in-memory state still works.
  }
}

const isPlace = (item) =>
  Boolean(item) &&
  typeof item.name === "string" &&
  Number.isFinite(Number(item.lat)) &&
  Number.isFinite(Number(item.lon))

/** Reads a list of places. Early versions saved bare city names, which `allowLegacy` lets through. */
export function readPlaces(key, allowLegacy = false) {
  const value = readStorage(key, [])
  if (!Array.isArray(value)) return []
  return value.filter((item) => (allowLegacy && typeof item === "string") || isPlace(item))
}
