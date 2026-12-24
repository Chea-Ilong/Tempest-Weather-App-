import { clamp, lerp, smoothstep } from "../lib/math.js"
import { approachScene } from "../lib/scene.js"
import { skyPalette, toCss } from "../lib/sky-palette.js"
import { createAtmosphere } from "./atmosphere.js"
import { createLandscape, drawLandscape } from "./landscape.js"
import { createLightning } from "./lightning.js"
import { createParticles } from "./particles.js"

// Moving things take small steps so nothing jumps after a slow frame. Scene changes follow
// the clock more closely, so they take the same time on a slow device.
const MAX_STEP = 0.05
const MAX_ELAPSED = 0.4

/**
 * Runs the sky. Give it a target scene and it eases there; the weather itself
 * (clouds, rain, trees, turbines) keeps moving while the engine is running.
 */
export function createSkyEngine({ skyCanvas, landCanvas, scene: initialScene }) {
  const atmosphere = createAtmosphere(skyCanvas)
  const context = landCanvas.getContext("2d")
  const particles = createParticles()
  const lightning = createLightning()

  const scene = { ...initialScene }
  let target = initialScene
  let settle = 0.9
  let landscape = createLandscape(scene.seed)
  let size = { width: 1, height: 1 }
  let ledge = null
  let windDeg = 270
  let frameId = 0
  let last = 0
  let time = 40
  let drift = 0
  let rotor = 0
  let quality = 0.5
  let slowFrames = 0
  let landOpacity = 1

  const resizeSky = () => atmosphere?.resize(size.width * quality, size.height * quality)

  function bodies() {
    const { width, height } = size
    const aspect = width / height
    const narrow = width < 760
    const centre = aspect * (narrow ? 0.55 : 0.68)
    const reach = aspect * (narrow ? 0.4 : 0.27)
    const at = (angle) => [centre - Math.cos(angle) * reach, 0.17 + Math.sin(angle) * (narrow ? 0.36 : 0.6)]
    return { sun: at(scene.sunAngle), moon: at(scene.sunAngle + Math.PI) }
  }

  function drawSimpleSky(palette, sun) {
    const { width, height } = size
    const fill = context.createLinearGradient(0, 0, 0, height * 0.85)
    fill.addColorStop(0, toCss(palette.zenith))
    fill.addColorStop(0.55, toCss(palette.mid))
    fill.addColorStop(1, toCss(palette.horizon))
    context.fillStyle = fill
    context.fillRect(0, 0, width, height)
    if (palette.daylight < 0.1 || scene.cloud > 0.8) return
    context.fillStyle = toCss(palette.sun)
    context.beginPath()
    context.arc(sun[0] * height, (1 - sun[1]) * height, height * 0.047, 0, Math.PI * 2)
    context.fill()
  }

  function draw(delta) {
    const { width, height } = size
    const palette = skyPalette(scene)
    const { sun, moon } = bodies()
    // Gusts are two slow waves laid over the steady wind.
    const gust = scene.windSpeed * (1 + 0.28 * Math.sin(time * 0.7) + 0.18 * Math.sin(time * 1.9 + 1))
    const flash = lightning.flash
    const frame = { width, height, delta, time, scene, palette, ledge, rotor, gust, windDeg, flash }

    atmosphere?.draw({
      time,
      drift,
      zenith: palette.zenith,
      mid: palette.mid,
      horizon: palette.horizon,
      lit: palette.lit,
      shade: palette.shade,
      sunColor: palette.sun,
      sun,
      moon,
      quiet: width < 760 ? [0.62, 1] : [0.36, 0.66],
      moonPhase: scene.moonPhase,
      daylight: palette.daylight,
      stars: palette.stars,
      cloud: scene.cloud,
      fog: scene.fog,
      flash,
      flashX: (lightning.x * width) / height,
    })

    context.clearRect(0, 0, width, height)
    if (!atmosphere) drawSimpleSky(palette, sun)
    particles.behind(context, frame)
    lightning.draw(context, frame)
    context.globalAlpha = landOpacity
    drawLandscape(context, landscape, frame)
    context.globalAlpha = 1
    if (scene.fog > 0.02) {
      const veil = context.createLinearGradient(0, height * 0.45, 0, height * 0.95)
      veil.addColorStop(0, toCss(palette.horizon, 0))
      veil.addColorStop(0.55, toCss(palette.horizon, scene.fog * 0.6))
      veil.addColorStop(1, toCss(palette.horizon, 0))
      context.fillStyle = veil
      context.fillRect(0, height * 0.45, width, height * 0.5)
    }
    particles.front(context, frame)
  }

  function advance(delta, elapsed) {
    time += delta
    drift += scene.windX * delta * 0.0075
    // Turbines start turning at about 1 m/s and hold a steady top speed, like real ones.
    rotor += lerp(0.05, 2.9, smoothstep(0.6, 13, scene.windSpeed)) * delta
    approachScene(scene, target, 1 - Math.exp(-elapsed / settle))
    lightning.update(delta, scene.thunder)

    // A new place gets its own ridge line: dip the old one out, then bring the new one in.
    if (landscape.seed !== target.seed) {
      landOpacity = Math.max(0, landOpacity - elapsed * 4)
      if (landOpacity === 0) landscape = Object.assign(createLandscape(target.seed), { seed: target.seed })
    } else if (landOpacity < 1) landOpacity = Math.min(1, landOpacity + elapsed * 2.6)
  }

  function watchSpeed(elapsed) {
    slowFrames = elapsed > 0.034 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
    if (slowFrames < 45 || quality <= 0.2) return
    quality = Math.max(0.2, quality - 0.12)
    slowFrames = 0
    resizeSky()
  }

  function tick(now) {
    frameId = requestAnimationFrame(tick)
    const elapsed = last ? (now - last) / 1000 : 0.016
    last = now
    watchSpeed(elapsed)
    const delta = clamp(elapsed, 0, MAX_STEP)
    advance(delta, clamp(elapsed, 0, MAX_ELAPSED))
    draw(delta)
  }

  landscape.seed = scene.seed

  return {
    resize(width, height) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      size = { width, height }
      landCanvas.width = Math.round(width * ratio)
      landCanvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      resizeSky()
      if (!frameId) draw(0)
    },
    /** `settle` is roughly how many seconds the sky takes to get most of the way there. */
    setScene(next, options = {}) {
      target = next
      settle = options.settle ?? 0.9
      windDeg = options.windDeg ?? windDeg
      if (frameId) return
      Object.assign(scene, next)
      if (landscape.seed !== next.seed) landscape = Object.assign(createLandscape(next.seed), { seed: next.seed })
      draw(0)
    },
    setLedge(next) {
      ledge = next
    },
    start() {
      if (frameId) return
      last = 0
      frameId = requestAnimationFrame(tick)
    },
    stop() {
      cancelAnimationFrame(frameId)
      frameId = 0
    },
    destroy() {
      cancelAnimationFrame(frameId)
      frameId = 0
      atmosphere?.destroy()
    },
  }
}
