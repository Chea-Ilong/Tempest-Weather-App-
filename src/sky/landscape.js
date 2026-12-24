import { PAGE, mixColor, toCss } from "../lib/sky-palette.js"
import { TAU, createRandom, lerp } from "../lib/math.js"

const RIDGES = [
  { base: 0.3, rise: 0.105, waves: 1.5, detail: 0.012 },
  { base: 0.225, rise: 0.085, waves: 2.1, detail: 0.01 },
  { base: 0.14, rise: 0.06, waves: 1.3, detail: 0.006 },
]

/** Builds the ridges, trees, turbines and cabin for a place. The seed comes from its coordinates. */
export function createLandscape(seed) {
  const random = createRandom(seed)
  const ridges = RIDGES.map((ridge) => {
    const parts = [1, 2.3, 4.7].map((step, index) => ({
      frequency: ridge.waves * step * lerp(0.8, 1.25, random()),
      phase: random() * TAU,
      size: 1 / (1 + index * 1.7),
    }))
    const total = parts.reduce((sum, part) => sum + part.size, 0)
    return {
      ...ridge,
      heightAt: (x) =>
        ridge.base +
        (ridge.rise * parts.reduce((sum, { frequency, phase, size }) => sum + Math.sin(x * frequency + phase) * size, 0)) / total +
        Math.sin(x * 37 + parts[0].phase) * ridge.detail * 0.25,
    }
  })

  const plant = (count, ridge, min, max) => {
    const trees = []
    while (trees.length < count) {
      const middle = random()
      const size = 2 + Math.floor(random() * 6)
      for (let index = 0; index < size && trees.length < count; index += 1) {
        trees.push({ x: middle + (random() - 0.5) * 0.09, ridge, size: lerp(min, max, random()), phase: random() * TAU })
      }
    }
    return trees
  }

  return {
    ridges,
    trees: [...plant(34, 1, 0.014, 0.026), ...plant(30, 2, 0.032, 0.066)],
    turbines: [
      { x: 0.79, ridge: 1, height: 0.27, phase: random() * TAU },
      { x: 0.925, ridge: 0, height: 0.13, phase: random() * TAU },
      { x: 0.655, ridge: 0, height: 0.105, phase: random() * TAU },
    ],
    cabin: { x: lerp(0.56, 0.7, random()), ridge: 2 },
  }
}

function drawRidge(context, ridge, width, height, color) {
  context.fillStyle = color
  context.beginPath()
  context.moveTo(0, height)
  for (let x = 0; x <= width + 8; x += 8) context.lineTo(x, height * (1 - ridge.heightAt(x / height)))
  context.lineTo(width + 8, height)
  context.fill()
}

function drawTree(context, tree, ground, x, height, sway) {
  const size = tree.size * height
  const half = size * 0.24
  // Upper tiers lean further, the way a trunk bends.
  context.beginPath()
  for (let tier = 0; tier < 3; tier += 1) {
    const bottom = ground - size * (0.12 + tier * 0.25)
    const top = bottom - size * 0.42
    const spread = half * (1 - tier * 0.24)
    const lean = sway * size * (0.04 + tier * 0.07)
    context.moveTo(x - spread + lean * 0.5, bottom)
    context.lineTo(x + lean * 1.5, top)
    context.lineTo(x + spread + lean * 0.5, bottom)
  }
  context.rect(x - size * 0.02, ground - size * 0.16, size * 0.04, size * 0.2)
  context.fill()
}

function drawTurbine(context, turbine, ground, x, height, { rotor, facing, color }) {
  const tall = turbine.height * height
  const hub = ground - tall
  const blade = tall * 0.56
  const thick = Math.max(0.8, tall * 0.017)

  context.fillStyle = color
  context.beginPath()
  context.moveTo(x - thick, ground + 4)
  context.lineTo(x - thick * 0.45, hub)
  context.lineTo(x + thick * 0.45, hub)
  context.lineTo(x + thick, ground + 4)
  context.fill()

  context.save()
  context.translate(x, hub)
  context.scale(facing, 1)
  for (let index = 0; index < 3; index += 1) {
    context.save()
    context.rotate(rotor + turbine.phase + (index * TAU) / 3)
    context.beginPath()
    context.moveTo(-thick * 0.35, 0)
    context.quadraticCurveTo(-thick * 1.25, -blade * 0.22, -thick * 0.12, -blade)
    context.lineTo(thick * 0.16, -blade)
    context.quadraticCurveTo(thick * 0.7, -blade * 0.3, thick * 0.35, 0)
    context.fill()
    context.restore()
  }
  context.beginPath()
  context.arc(0, 0, thick * 0.95, 0, TAU)
  context.fill()
  context.restore()
}

function drawCabin(context, cabin, ground, x, height, { night, color, time }) {
  const size = height * 0.02
  context.fillStyle = color
  context.beginPath()
  context.rect(x - size, ground - size * 0.95, size * 2, size * 1.3)
  context.moveTo(x - size * 1.3, ground - size * 0.9)
  context.lineTo(x, ground - size * 1.9)
  context.lineTo(x + size * 1.3, ground - size * 0.9)
  context.rect(x + size * 0.45, ground - size * 1.95, size * 0.32, size * 0.9)
  context.fill()
  if (night < 0.05) return

  const flicker = 0.92 + 0.08 * Math.sin(time * 3.1) * Math.sin(time * 1.7)
  const glow = context.createRadialGradient(x, ground - size * 0.4, 0, x, ground - size * 0.4, size * 4)
  glow.addColorStop(0, `rgb(255 186 104 / ${0.3 * night * flicker})`)
  glow.addColorStop(1, "rgb(255 186 104 / 0)")
  context.fillStyle = glow
  context.fillRect(x - size * 4, ground - size * 4.4, size * 8, size * 8)
  context.fillStyle = `rgb(255 205 130 / ${night * flicker})`
  context.fillRect(x - size * 0.62, ground - size * 0.62, size * 0.42, size * 0.42)
  context.fillRect(x + size * 0.16, ground - size * 0.62, size * 0.42, size * 0.42)
}

export function drawLandscape(context, landscape, { width, height, palette, scene, time, rotor, gust, windDeg, flash }) {
  const aspect = width / height
  const place = (item) => {
    const x = item.x * width
    return [height * (1 - landscape.ridges[item.ridge].heightAt(item.x * aspect)), x]
  }
  const lift = (color) => (flash > 0.01 ? mixColor(color, [0.62, 0.68, 0.82], flash * 0.28) : color)
  const facing = 0.5 + 0.5 * Math.abs(Math.cos((windDeg * Math.PI) / 180))
  const steel = lift(mixColor(palette.ridges[0], [0.93, 0.95, 0.97], 0.3 + palette.daylight * 0.45))

  landscape.ridges.forEach((ridge, index) => {
    const color = toCss(lift(palette.ridges[index]))
    // Turbines stand behind their own ridge so the tower sinks into it.
    for (const turbine of landscape.turbines) {
      if (turbine.ridge !== index) continue
      const [ground, x] = place(turbine)
      const far = turbine.height < 0.2
      drawTurbine(context, turbine, ground, x, height, {
        rotor: far ? rotor * 1.25 : rotor,
        facing,
        color: toCss(far ? mixColor(steel, palette.horizon, 0.45) : steel),
      })
    }
    const dark = toCss(lift(palette.trees[index]))
    context.fillStyle = dark
    for (const tree of landscape.trees) {
      if (tree.ridge !== index) continue
      const [ground, x] = place(tree)
      const sway = gust * 0.12 * Math.sign(scene.windX) + Math.sin(time * (1.1 + gust * 0.16) + tree.phase + tree.x * 9) * (0.05 + gust * 0.045)
      drawTree(context, tree, ground + 2, x, height, sway)
    }
    if (landscape.cabin.ridge === index) {
      const [ground, x] = place(landscape.cabin)
      drawCabin(context, landscape.cabin, ground, x, height, { night: 1 - palette.daylight, color: dark, time })
    }
    drawRidge(context, ridge, width, height, color)
  })

  const fade = context.createLinearGradient(0, height * 0.8, 0, height)
  fade.addColorStop(0, toCss(PAGE, 0))
  fade.addColorStop(1, toCss(PAGE))
  context.fillStyle = fade
  context.fillRect(0, height * 0.8, width, height * 0.2 + 1)
}
