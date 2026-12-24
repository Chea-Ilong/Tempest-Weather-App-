const DAY_SECONDS = 86_400
const SYNODIC_MONTH_SECONDS = 29.53058867 * DAY_SECONDS
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14) / 1000

export function getMoonData(timestamp = Date.now() / 1000) {
  const phase = (((timestamp - KNOWN_NEW_MOON) % SYNODIC_MONTH_SECONDS) + SYNODIC_MONTH_SECONDS) % SYNODIC_MONTH_SECONDS
  const fraction = phase / SYNODIC_MONTH_SECONDS
  const names = [
    "New Moon",
    "Waxing Crescent",
    "First Quarter",
    "Waxing Gibbous",
    "Full Moon",
    "Waning Gibbous",
    "Last Quarter",
    "Waning Crescent",
  ]

  return {
    moonPhase: fraction,
    moonIllumination: (1 - Math.cos(2 * Math.PI * fraction)) / 2,
    moonName: names[Math.round(fraction * 8) % 8],
  }
}

export function getMoonPhasePath(phase, center = 64, radius = 50) {
  const value = Number.isFinite(phase) ? ((phase % 1) + 1) % 1 : 0
  const waxing = value <= 0.5
  const terminatorRadius = Math.abs(Math.cos(2 * Math.PI * value) * radius)
  const outerSweep = waxing ? 1 : 0
  const terminatorSweep = waxing ? (value <= 0.25 ? 0 : 1) : value <= 0.75 ? 0 : 1
  const top = center - radius
  const bottom = center + radius
  const terminator =
    terminatorRadius < 0.01
      ? `L ${center} ${top}`
      : `A ${terminatorRadius.toFixed(3)} ${radius} 0 0 ${terminatorSweep} ${center} ${top}`

  return `M ${center} ${top} A ${radius} ${radius} 0 0 ${outerSweep} ${center} ${bottom} ${terminator} Z`
}

export function buildAstronomicalData(weather) {
  const sunrise = weather.sys.sunrise
  const sunset = weather.sys.sunset

  return {
    goldenMorningStart: sunrise - 30 * 60,
    goldenMorningEnd: sunrise + 30 * 60,
    goldenEveningStart: sunset - 30 * 60,
    goldenEveningEnd: sunset + 30 * 60,
    blueHourMorningStart: sunrise - 60 * 60,
    blueHourMorningEnd: sunrise - 30 * 60,
    blueHourEveningStart: sunset + 30 * 60,
    blueHourEveningEnd: sunset + 60 * 60,
    ...getMoonData(weather.dt),
  }
}

/** Dew point in °C from temperature and relative humidity (Magnus formula). */
export function dewPoint(celsius, humidity) {
  const gamma = Math.log(Math.max(1, humidity) / 100) + (17.62 * celsius) / (243.12 + celsius)
  return (243.12 * gamma) / (17.62 - gamma)
}
