const CLOUD = "M8.6 24.5a5.1 5.1 0 0 1-.5-10.2 7.3 7.3 0 0 1 14-1.7 5.6 5.6 0 0 1 1.1 11.9Z"

function iconKind(conditionId) {
  if (conditionId < 300) return "storm"
  if (conditionId < 600) return conditionId > 500 ? "rain" : "drizzle"
  if (conditionId < 700) return "snow"
  if (conditionId < 800) return "fog"
  if (conditionId === 800) return "clear"
  return conditionId <= 802 ? "partly" : "cloudy"
}

const Sun = ({ cx, cy, r }) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill="var(--color-sun)" />
    <g className="wi-sun" style={{ "--cx": `${cx}px`, "--cy": `${cy}px` }} stroke="var(--color-sun)" strokeWidth="1.8" strokeLinecap="round">
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index * Math.PI) / 4
        const point = (distance) => [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance]
        const [x1, y1] = point(r + 2.4)
        const [x2, y2] = point(r + 4.6)
        return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} />
      })}
    </g>
  </>
)

const Moon = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path className="wi-moon" d="M3.2-7.6A8 8 0 1 0 7.6 3.2 6.4 6.4 0 0 1 3.2-7.6Z" fill="#dfe5ee" />
  </g>
)

const Cloud = ({ x = 0, y = 0, scale = 1, back = false }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path className={back ? "wi-cloud-back" : "wi-cloud"} d={CLOUD} fill={back ? "#7f8c9c" : "#dbe3ec"} />
  </g>
)

const Drops = ({ xs, y = 24 }) =>
  xs.map((x, index) => (
    <line
      key={x}
      className="wi-drop"
      style={{ animationDelay: `${index * -0.42}s` }}
      x1={x}
      y1={y}
      x2={x - 1}
      y2={y + 3.4}
      stroke="var(--color-rain)"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  ))

const Flakes = ({ xs }) =>
  xs.map((x, index) => (
    <path
      key={x}
      className="wi-flake"
      style={{ animationDelay: `${index * -1.05}s` }}
      d={`M${x - 1.7} 26h3.4M${x} 24.3v3.4`}
      stroke="#eef4fb"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  ))

const drawings = {
  clear: (night) =>
    night ? (
      <>
        <Moon x={15.5} y={16.5} scale={1.12} />
        <circle className="wi-star" cx="25" cy="7.5" r="1.1" fill="#dfe5ee" />
        <circle className="wi-star" style={{ animationDelay: "-1.4s" }} cx="27" cy="14" r="0.8" fill="#dfe5ee" />
      </>
    ) : (
      <Sun cx={16} cy={16} r={6} />
    ),
  partly: (night) => (
    <>
      {night ? <Moon x={20.5} y={10.5} scale={0.82} /> : <Sun cx={20.5} cy={11} r={4.6} />}
      <Cloud x={-1.5} y={4.5} scale={0.92} />
    </>
  ),
  cloudy: () => (
    <>
      <Cloud x={9} y={-1} scale={0.74} back />
      <Cloud x={-1} y={3} />
    </>
  ),
  drizzle: () => (
    <>
      <Cloud y={-3.5} />
      <Drops xs={[12, 19]} />
    </>
  ),
  rain: () => (
    <>
      <Cloud y={-3.5} />
      <Drops xs={[10, 15.5, 21]} />
    </>
  ),
  storm: () => (
    <>
      <Cloud y={-4} />
      <path className="wi-bolt" d="m17.6 17.5-5 6.8h3.6l-1.5 5.2 5.6-7.2h-3.8l2-4.8Z" fill="var(--color-sun)" />
      <Drops xs={[9.5, 23]} y={23} />
    </>
  ),
  snow: () => (
    <>
      <Cloud y={-3.5} />
      <Flakes xs={[10, 16, 22]} />
    </>
  ),
  fog: () => (
    <>
      <Cloud y={-5} />
      {[23.5, 27.5].map((y, index) => (
        <line
          key={y}
          className="wi-fog"
          style={{ animationDelay: `${index * -2.5}s` }}
          x1={7 + index * 3}
          x2={23 + index * 2}
          y1={y}
          y2={y}
          stroke="#9fabb9"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      ))}
    </>
  ),
}

/** Animated weather icon for an OpenWeather condition. Pass `label` when no text sits next to it. */
export default function WeatherIcon({ conditionId, icon = "01d", label, className = "size-8", ...rest }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={`shrink-0 overflow-visible ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    >
      {drawings[iconKind(conditionId)](icon.endsWith("n"))}
    </svg>
  )
}
