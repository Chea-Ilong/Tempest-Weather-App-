import { lerp } from "../lib/math.js"

function branch(x, y, endY, spread, depth, segments) {
  let currentX = x
  let currentY = y
  const steps = Math.max(4, Math.round((endY - y) / 0.028))
  for (let step = 0; step < steps; step += 1) {
    const nextX = currentX + (Math.random() - 0.5) * spread
    const nextY = currentY + ((endY - y) / steps) * lerp(0.7, 1.3, Math.random())
    segments.push([currentX, currentY, nextX, nextY, depth])
    if (depth < 2 && Math.random() < 0.2) {
      branch(nextX, nextY, nextY + (endY - nextY) * lerp(0.25, 0.6, Math.random()), spread * 1.25, depth + 1, segments)
    }
    currentX = nextX
    currentY = nextY
  }
}

/**
 * One strike every few seconds at most. Each is a single swell of light that fades,
 * well under the three flashes a second that WCAG 2.3.1 sets as the limit.
 */
export function createLightning() {
  let wait = 1.6
  let life = 0
  let x = 0.6
  let segments = []

  return {
    update(delta, thunder) {
      life = Math.max(0, life - delta * 1.7)
      if (thunder < 0.5) return
      wait -= delta
      if (wait > 0) return
      wait = lerp(4.5, 11, Math.random())
      life = 1
      x = lerp(0.42, 0.94, Math.random())
      segments = []
      branch(x, 0.05, lerp(0.62, 0.72, Math.random()), 0.034, 0, segments)
    },
    get flash() {
      return life ** 2.2
    },
    get x() {
      return x
    },
    draw(context, { width, height }) {
      if (life < 0.35) return
      const strength = (life - 0.35) / 0.65
      context.save()
      context.lineCap = "round"
      for (const [glow, alpha] of [[7, 0.14], [1, 0.95]]) {
        for (const depth of [0, 1, 2]) {
          context.strokeStyle = `rgb(226 234 255 / ${alpha * strength * (1 - depth * 0.3)})`
          context.lineWidth = glow === 1 ? 2.4 - depth * 0.75 : glow - depth * 2
          context.beginPath()
          for (const [x1, y1, x2, y2, level] of segments) {
            if (level !== depth) continue
            context.moveTo(x1 * width, y1 * height)
            context.lineTo(x2 * width, y2 * height)
          }
          context.stroke()
        }
      }
      context.restore()
    },
  }
}
