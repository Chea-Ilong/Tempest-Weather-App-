/**
 * A smooth path through points with rising x. Uses monotone cubic interpolation,
 * so the curve never swings above or below the real values.
 */
export function smoothPath(points) {
  if (points.length === 0) return ""
  if (points.length === 1) return `M${points[0].x},${points[0].y}`

  const slopes = points.slice(1).map((point, index) => (point.y - points[index].y) / (point.x - points[index].x))
  const tangents = points.map((_, index) => {
    if (index === 0) return slopes[0]
    if (index === points.length - 1) return slopes.at(-1)
    const before = slopes[index - 1]
    const after = slopes[index]
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  })

  const round = (value) => Number(value.toFixed(2))
  return points.slice(1).reduce((path, point, index) => {
    const from = points[index]
    const third = (point.x - from.x) / 3
    const handles = [from.x + third, from.y + tangents[index] * third, point.x - third, point.y - tangents[index + 1] * third]
    return `${path}C${[...handles, point.x, point.y].map(round).join(",")}`
  }, `M${round(points[0].x)},${round(points[0].y)}`)
}

export function linearScale([fromMin, fromMax], [toMin, toMax]) {
  const span = fromMax - fromMin || 1
  return (value) => toMin + ((value - fromMin) / span) * (toMax - toMin)
}
