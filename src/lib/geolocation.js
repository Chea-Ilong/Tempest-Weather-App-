import { placeAt } from "./openweather"

const OPTIONS = { enableHighAccuracy: false, timeout: 10_000, maximumAge: 10 * 60 * 1000 }

const currentPosition = () =>
  new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, OPTIONS))

/** Asks the browser where the visitor is and puts a name to it. */
export async function findPlace() {
  if (!navigator.geolocation) throw new Error("This browser cannot share your location. Search for your city instead")

  let coords
  try {
    coords = (await currentPosition()).coords
  } catch (caught) {
    throw new Error(
      caught.code === 1
        ? "Location access is off. Allow it in your browser, or search for your city"
        : "Your location could not be found. Search for your city instead",
      { cause: caught },
    )
  }

  const position = { lat: coords.latitude, lon: coords.longitude }
  // Coordinates are enough for a forecast, so a failed name lookup is not an error.
  return (await placeAt(position).catch(() => null)) ?? { ...position, name: "" }
}
