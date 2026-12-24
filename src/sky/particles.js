import { TAU, clamp, lerp, mod } from "../lib/math.js"

const MAX_DROPS = 620
const MAX_FLAKES = 380
const MAX_SPLASHES = 90

const spawn = (count, create) => Array.from({ length: count }, create)

/** Rain, snow, wind-blown leaves, birds and shooting stars. Positions run from 0 to 1. */
export function createParticles() {
  const drops = spawn(MAX_DROPS, () => ({ x: Math.random(), y: Math.random(), depth: Math.random() ** 1.6 }))
  const flakes = spawn(MAX_FLAKES, () => ({ x: Math.random(), y: Math.random(), depth: Math.random() ** 1.4, phase: Math.random() * TAU }))
  const leaves = spawn(14, () => ({ x: Math.random(), y: lerp(0.45, 0.85, Math.random()), phase: Math.random() * TAU, pace: lerp(0.7, 1.3, Math.random()) }))
  const birds = spawn(7, (_, index) => ({ row: Math.ceil(index / 2), side: index % 2 ? 1 : -1, phase: Math.random() * TAU }))
  const splashes = []
  const flock = { x: -0.2, y: 0.4, direction: 1, wait: 3 }
  const meteor = { life: 0, wait: 6, x: 0, y: 0 }

  const splash = (x, y, depth) => {
    if (splashes.length < MAX_SPLASHES) splashes.push({ x, y, depth, life: 0 })
  }

  function drawRain(context, { width, height, delta, scene, palette, ledge }) {
    const active = Math.floor(MAX_DROPS * scene.rain * clamp(width / 1300, 0.4, 1))
    if (active < 1) return
    const slant = clamp(scene.windX * 0.034, -0.75, 0.75)
    const tint = lerp(150, 226, palette.daylight)
    // Three passes by depth keep it to three stroke calls however many drops there are.
    for (let layer = 0; layer < 3; layer += 1) {
      const near = layer / 2
      context.strokeStyle = `rgb(${tint} ${tint + 12} ${tint + 24} / ${lerp(0.16, 0.5, near)})`
      context.lineWidth = lerp(0.7, 1.7, near)
      context.beginPath()
      for (let index = layer; index < active; index += 3) {
        const drop = drops[index]
        const speed = lerp(0.95, 1.9, near) * lerp(0.85, 1.15, drop.depth) * (0.8 + scene.rain * 0.35)
        drop.y += speed * delta
        drop.x = mod(drop.x + (slant * speed * delta * height) / width, 1)
        const x = drop.x * width
        const y = drop.y * height
        const onLedge = near > 0.4 && ledge && x > ledge.left && x < ledge.right && y >= ledge.top
        if (onLedge || drop.y > 1.02) {
          if (onLedge && Math.random() < 0.5) splash(x, ledge.top, near)
          drop.y = -Math.random() * 0.25
          drop.x = Math.random()
          continue
        }
        const length = lerp(9, 26, near) * (0.75 + scene.rain * 0.5)
        context.moveTo(x, y)
        context.lineTo(x - slant * length, y - length)
      }
      context.stroke()
    }
  }

  function drawSplashes(context, { delta }) {
    if (!splashes.length) return
    context.fillStyle = "rgb(214 228 242 / 0.6)"
    context.beginPath()
    for (let index = splashes.length - 1; index >= 0; index -= 1) {
      const item = splashes[index]
      item.life += delta * 3.4
      if (item.life >= 1) {
        splashes.splice(index, 1)
        continue
      }
      const spread = item.life * 9
      const rise = Math.sin(item.life * Math.PI) * 7
      const size = (1 - item.life) * 1.5
      for (const side of [-1, 0.25, 1]) {
        const x = item.x + side * spread
        const y = item.y - rise * (side === 0.25 ? 1.35 : 1)
        context.moveTo(x + size, y)
        context.arc(x, y, size, 0, TAU)
      }
    }
    context.fill()
  }

  function drawSnow(context, { width, height, delta, time, scene, palette }) {
    const active = Math.floor(MAX_FLAKES * scene.snow * clamp(width / 1300, 0.45, 1))
    if (active < 1) return
    const light = lerp(196, 255, palette.daylight)
    for (let layer = 0; layer < 3; layer += 1) {
      const near = layer / 2
      context.fillStyle = `rgb(${light} ${light} 255 / ${lerp(0.45, 0.92, near)})`
      context.beginPath()
      for (let index = layer; index < active; index += 3) {
        const flake = flakes[index]
        const speed = lerp(0.045, 0.13, near) * lerp(0.8, 1.2, flake.depth)
        flake.y += speed * delta
        flake.x = mod(flake.x + (scene.windX * 0.006 + Math.sin(time * 0.9 + flake.phase) * 0.012) * lerp(0.5, 1.2, near) * delta, 1)
        if (flake.y > 1.02) {
          flake.y = -0.03
          flake.x = Math.random()
        }
        const radius = lerp(0.8, 3, near) * lerp(0.7, 1.2, flake.depth)
        const x = flake.x * width
        const y = flake.y * height
        context.moveTo(x + radius, y)
        context.arc(x, y, radius, 0, TAU)
      }
      context.fill()
    }
  }

  function drawLeaves(context, { width, height, delta, time, scene, palette }) {
    const strength = clamp((scene.windSpeed - 7) / 5) * (1 - scene.snow)
    if (strength <= 0) return
    context.fillStyle = `rgb(${lerp(70, 176, palette.daylight)} ${lerp(66, 128, palette.daylight)} ${lerp(62, 70, palette.daylight)} / ${strength * 0.85})`
    for (const leaf of leaves) {
      leaf.x = mod(leaf.x + scene.windX * 0.02 * leaf.pace * delta, 1.1)
      const x = (leaf.x - 0.05) * width
      const y = (leaf.y + Math.sin(time * 1.7 * leaf.pace + leaf.phase) * 0.045) * height
      context.save()
      context.translate(x, y)
      context.rotate(time * 3.2 * leaf.pace + leaf.phase)
      context.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(time * 4 * leaf.pace + leaf.phase)))
      context.beginPath()
      context.ellipse(0, 0, 4.4, 2, 0, 0, TAU)
      context.fill()
      context.restore()
    }
  }

  function drawBirds(context, { width, height, delta, time, scene, palette }) {
    const calm = palette.daylight > 0.45 && scene.rain < 0.05 && scene.snow < 0.05 && scene.fog < 0.4 && scene.windSpeed < 10
    if (flock.wait > 0) {
      if (!calm) return
      flock.wait -= delta
      if (flock.wait > 0) return
      flock.direction = Math.random() < 0.5 ? -1 : 1
      flock.x = flock.direction > 0 ? -0.1 : 1.1
      flock.y = lerp(0.34, 0.5, Math.random())
    }
    flock.x += flock.direction * 0.032 * delta
    if (flock.x < -0.15 || flock.x > 1.15) {
      flock.wait = lerp(9, 22, Math.random())
      return
    }
    context.strokeStyle = "rgb(24 34 46 / 0.62)"
    context.lineWidth = 1.5
    context.lineCap = "round"
    context.beginPath()
    for (const bird of birds) {
      const x = flock.x * width - flock.direction * bird.row * 19 + Math.sin(time * 0.7 + bird.phase) * 5
      const y = flock.y * height + bird.side * bird.row * 9 + Math.sin(time * 0.9 + bird.phase) * 5
      // Beat the wings for a while, then glide.
      const beat = Math.sin(time * 0.6 + bird.phase) > -0.2 ? Math.sin(time * 9 + bird.phase) : 0.35
      context.moveTo(x - 7, y - beat * 4)
      context.quadraticCurveTo(x - 3, y - 2.4 - beat, x, y)
      context.quadraticCurveTo(x + 3, y - 2.4 - beat, x + 7, y - beat * 4)
    }
    context.stroke()
  }

  function drawMeteor(context, { width, height, delta, palette }) {
    if (meteor.life <= 0) {
      if (palette.stars < 0.6) return
      meteor.wait -= delta
      if (meteor.wait > 0) return
      Object.assign(meteor, { life: 1, wait: lerp(8, 20, Math.random()), x: lerp(0.35, 0.95, Math.random()), y: lerp(0.06, 0.26, Math.random()) })
    }
    meteor.life -= delta * 1.25
    const progress = 1 - Math.max(0, meteor.life)
    const x = (meteor.x - progress * 0.17) * width
    const y = (meteor.y + progress * 0.13) * height
    const tail = Math.sin(progress * Math.PI) * width * 0.075
    const trail = context.createLinearGradient(x, y, x + tail, y - tail * 0.45)
    trail.addColorStop(0, `rgb(255 255 255 / ${Math.sin(progress * Math.PI) * 0.9})`)
    trail.addColorStop(1, "rgb(255 255 255 / 0)")
    context.strokeStyle = trail
    context.lineWidth = 1.6
    context.beginPath()
    context.moveTo(x, y)
    context.lineTo(x + tail, y - tail * 0.45)
    context.stroke()
  }

  return {
    behind(context, frame) {
      drawMeteor(context, frame)
      drawBirds(context, frame)
    },
    front(context, frame) {
      drawLeaves(context, frame)
      drawSnow(context, frame)
      drawRain(context, frame)
      drawSplashes(context, frame)
    },
  }
}
