export const TAU = Math.PI * 2

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const lerp = (from, to, amount) => from + (to - from) * amount
export const mod = (value, size) => ((value % size) + size) % size

export function smoothstep(edge0, edge1, value) {
  const t = clamp((value - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

/** Shortest signed distance between two angles, for easing across the 0/2π seam. */
export const angleDelta = (from, to) => mod(to - from + Math.PI, TAU) - Math.PI

/** Small seeded generator (mulberry32), so a place always gets the same landscape. */
export function createRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
