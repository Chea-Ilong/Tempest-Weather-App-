const DAY_SECONDS = 86_400
const SYNODIC_MONTH_SECONDS = 29.53058867 * DAY_SECONDS
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14) / 1000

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

export function getActivityPlan(weather) {
  const temperature = weather.main.temp
  const wind = weather.wind.speed
  const conditionId = weather.weather[0].id
  const isDay = weather.weather[0].icon.includes("d")
  const isStorm = conditionId >= 200 && conditionId < 300
  const isWet = conditionId >= 300 && conditionId < 600
  const isSnow = conditionId >= 600 && conditionId < 700
  const isFoggy = conditionId >= 700 && conditionId < 800
  const isClear = conditionId === 800
  if (isStorm || wind >= 13.8) {
    return {
      status: "indoors",
      title: isStorm ? "Keep plans indoors for now" : "Strong wind—choose an indoor plan",
      description: isStorm
        ? "Thunderstorms can change quickly. Wait until the storm has fully passed."
        : "Loose objects and exposed routes may be unsafe in the current wind.",
      outdoor: [],
      photography: {
        title: "Shoot safely from inside",
        detail: isStorm
          ? "Try rain trails or distant lightning through a closed window."
          : "Use window light for calm portraits or still life.",
      },
    }
  }

  if (isWet) {
    return {
      status: "caution",
      title: "Keep outdoor plans short",
      description: "Rain-friendly options are best. Take a light layer and watch for slippery surfaces.",
      outdoor: [
        { icon: "☂️", name: "Covered walk", detail: "Choose a sheltered, familiar route" },
        { icon: "📷", name: "Puddle photo walk", detail: "Look for reflections after the rain eases" },
      ],
      photography: {
        title: "Look for reflections",
        detail: "Windows, wet streets and puddles add depth without needing harsh sunlight.",
      },
    }
  }

  if (temperature >= 35) {
    return {
      status: "caution",
      title: "Plan around the heat",
      description: "Choose shade or water, keep the session short and bring more water than usual.",
      outdoor: [
        { icon: "🏊", name: "Pool or swim", detail: "Best in a supervised, shaded spot" },
        { icon: "🌳", name: "Shaded stroll", detail: "Go early or near sunset" },
        { icon: "🧺", name: "Sunset picnic", detail: "Wait until the temperature drops" },
      ],
      photography: {
        title: "Wait for golden hour",
        detail: "Late light is softer, cooler and more flattering than the midday sun.",
      },
    }
  }

  if (isSnow || temperature < 3) {
    return {
      status: "caution",
      title: "Cold, but workable with layers",
      description: "Keep moving, dress for the wind and avoid untreated paths.",
      outdoor: [
        { icon: "🥾", name: isSnow ? "Snow walk" : "Brisk walk", detail: "Choose a short loop with good footing" },
        { icon: "📷", name: "Winter photo walk", detail: "Pack spare battery power" },
        { icon: "☕", name: "Coffee walk", detail: "Pair a quick outing with a warm stop" },
      ],
      photography: {
        title: isSnow ? "Protect bright highlights" : "Use the crisp air",
        detail: isSnow
          ? "Lower exposure slightly to keep texture in snow."
          : "Cold, clear air can reveal sharp distant detail.",
      },
    }
  }

  let outdoor
  if (!isDay && isClear) {
    outdoor = [
      { icon: "🔭", name: "Stargazing", detail: "Find a dark spot away from streetlights" },
      { icon: "🌙", name: "Evening walk", detail: "Take a well-lit, familiar route" },
      { icon: "🍽️", name: "Outdoor dining", detail: "Comfortable for a relaxed evening" },
    ]
  } else if (temperature >= 28) {
    outdoor = [
      { icon: "🏊", name: "Swim or waterside break", detail: "Stay cool and keep water nearby" },
      { icon: "🌳", name: "Shaded park visit", detail: "Avoid long stretches in direct sun" },
      { icon: "🌙", name: "Evening walk", detail: "More comfortable as the day cools" },
    ]
  } else if (temperature < 15) {
    outdoor = [
      { icon: "🚶", name: "Brisk walk", detail: "A light layer should keep it comfortable" },
      { icon: "🥾", name: "Trail time", detail: "Cool air suits a steady pace" },
      { icon: "☕", name: "Coffee outdoors", detail: "Pick a sheltered table" },
    ]
  } else {
    outdoor = [
      { icon: "🚶", name: "Park walk", detail: "Comfortable conditions for an easy loop" },
      { icon: "🚲", name: "Bike or hike", detail: "Good weather for a longer outing" },
      { icon: "🍽️", name: "Outdoor meal", detail: "Make the most of the mild air" },
    ]
  }

  if (wind >= 7.9) outdoor = outdoor.filter(({ name }) => !name.includes("Bike"))

  return {
    status: isFoggy || wind >= 7.9 ? "caution" : "great",
    title: isFoggy ? "Good for a nearby, low-key outing" : "Good conditions to head outside",
    description: isFoggy
      ? "Visibility is reduced, so keep to familiar routes and use reflective gear."
      : "Comfortable options based on the temperature, sky and wind right now.",
    outdoor: outdoor.slice(0, 3),
    photography: {
      title: isFoggy ? "Use the atmosphere" : isClear ? "Chase clean light" : "Clouds are a softbox",
      detail: isFoggy
        ? "Layer nearby and distant subjects to show depth in the mist."
        : isClear
          ? isDay
            ? "Try side-lit portraits or wait for longer shadows near sunset."
            : "Use a steady surface for stars and light trails."
          : "Soft, even light is ideal for portraits and moody landscapes.",
    },
  }
}

const localDay = (timestamp, timezoneOffset) =>
  new Date((timestamp + timezoneOffset) * 1000).toISOString().slice(0, 10)

const localHour = (timestamp, timezoneOffset) => new Date((timestamp + timezoneOffset) * 1000).getUTCHours()

export function processDailyForecast(items, timezoneOffset = 0) {
  const days = new Map()

  for (const item of items) {
    const key = localDay(item.dt, timezoneOffset)
    const day = days.get(key) || []
    day.push(item)
    days.set(key, day)
  }

  return [...days.values()].slice(0, 5).map((itemsForDay) => {
    const representative = itemsForDay.reduce((closest, item) =>
      Math.abs(localHour(item.dt, timezoneOffset) - 12) < Math.abs(localHour(closest.dt, timezoneOffset) - 12)
        ? item
        : closest,
    )

    return {
      ...representative,
      dailyMin: Math.min(...itemsForDay.map((item) => item.main.temp_min)),
      dailyMax: Math.max(...itemsForDay.map((item) => item.main.temp_max)),
      precipitationProbability: Math.max(...itemsForDay.map((item) => item.pop || 0)),
    }
  })
}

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
