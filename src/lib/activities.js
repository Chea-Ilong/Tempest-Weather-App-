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
      title: isStorm ? "Keep plans indoors for now" : "Strong wind, so choose an indoor plan",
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
        { icon: "umbrella", name: "Covered walk", detail: "Choose a sheltered, familiar route" },
        { icon: "camera", name: "Puddle photo walk", detail: "Look for reflections after the rain eases" },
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
        { icon: "swim", name: "Pool or swim", detail: "Best in a supervised, shaded spot" },
        { icon: "tree", name: "Shaded stroll", detail: "Go early or near sunset" },
        { icon: "picnic", name: "Sunset picnic", detail: "Wait until the temperature drops" },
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
        { icon: "boots", name: isSnow ? "Snow walk" : "Brisk walk", detail: "Choose a short loop with good footing" },
        { icon: "camera", name: "Winter photo walk", detail: "Pack spare battery power" },
        { icon: "coffee", name: "Coffee walk", detail: "Pair a quick outing with a warm stop" },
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
      { icon: "telescope", name: "Stargazing", detail: "Find a dark spot away from streetlights" },
      { icon: "moon", name: "Evening walk", detail: "Take a well-lit, familiar route" },
      { icon: "dining", name: "Outdoor dining", detail: "Comfortable for a relaxed evening" },
    ]
  } else if (temperature >= 28) {
    outdoor = [
      { icon: "swim", name: "Swim or waterside break", detail: "Stay cool and keep water nearby" },
      { icon: "tree", name: "Shaded park visit", detail: "Avoid long stretches in direct sun" },
      { icon: "moon", name: "Evening walk", detail: "More comfortable as the day cools" },
    ]
  } else if (temperature < 15) {
    outdoor = [
      { icon: "walk", name: "Brisk walk", detail: "A light layer should keep it comfortable" },
      { icon: "boots", name: "Trail time", detail: "Cool air suits a steady pace" },
      { icon: "coffee", name: "Coffee outdoors", detail: "Pick a sheltered table" },
    ]
  } else {
    outdoor = [
      { icon: "walk", name: "Park walk", detail: "Comfortable conditions for an easy loop" },
      { icon: "bike", name: "Bike or hike", detail: "Good weather for a longer outing" },
      { icon: "dining", name: "Outdoor meal", detail: "Make the most of the mild air" },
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
