const rays = Array.from({ length: 12 }, (_, index) => index * 30)
const stars = [
  [24, 35, 2],
  [45, 18, 1.5],
  [155, 25, 2],
  [178, 54, 1.5],
  [25, 145, 1.5],
  [164, 153, 2],
  [140, 178, 1.4],
]

const Sun = () => (
  <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
    <defs>
      <radialGradient id="sky-sun-body" cx="36%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#fff86a" />
        <stop offset="72%" stopColor="#f8ea36" />
        <stop offset="100%" stopColor="#f7d928" />
      </radialGradient>
      <filter id="sky-sun-glow" x="-70%" y="-70%" width="240%" height="240%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
    </defs>
    <circle cx="100" cy="100" r="66" fill="#fff45c" opacity="0.48" filter="url(#sky-sun-glow)" />
    <g className="sky-spin">
      {rays.map((rotation) => (
        <path
          key={rotation}
          d="M100 4 88 46h24Z"
          transform={`rotate(${rotation} 100 100)`}
          fill="#fff45c"
          opacity="0.95"
        />
      ))}
    </g>
    <circle cx="100" cy="100" r="59" fill="url(#sky-sun-body)" />
    <circle cx="82" cy="78" r="17" fill="#fff" opacity="0.08" />
  </svg>
)

const Moon = () => (
  <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
    <defs>
      <radialGradient id="sky-moon-body" cx="35%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#fff" />
        <stop offset="65%" stopColor="#e8e9ef" />
        <stop offset="100%" stopColor="#afb4c4" />
      </radialGradient>
      <filter id="sky-moon-glow" x="-70%" y="-70%" width="240%" height="240%">
        <feGaussianBlur stdDeviation="12" />
      </filter>
    </defs>
    {stars.map(([cx, cy, radius], index) => (
      <circle
        key={`${cx}-${cy}`}
        cx={cx}
        cy={cy}
        r={radius}
        fill="#fff"
        className="sky-twinkle"
        style={{ animationDelay: `${index * -0.35}s` }}
      />
    ))}
    <g className="moon-spin">
    <circle cx="100" cy="100" r="62" fill="#dbeafe" opacity="0.36" filter="url(#sky-moon-glow)" />
    <circle cx="100" cy="100" r="57" fill="url(#sky-moon-body)" />
    {[
      [78, 70, 10],
      [119, 62, 6],
      [126, 104, 12],
      [83, 123, 8],
      [108, 139, 5],
    ].map(([cx, cy, radius]) => (
      <g key={`${cx}-${cy}`}>
        <circle cx={cx} cy={cy} r={radius} fill="#858b9a" opacity="0.28" />
        <circle cx={cx - 2} cy={cy - 2} r={radius * 0.65} fill="#fff" opacity="0.14" />
      </g>
    ))}
    <circle cx="100" cy="100" r="57" fill="none" stroke="#fff" strokeOpacity="0.45" />
    </g>
  </svg>
)

const SkyAnimation = ({ isDay }) => (
  <div className="sky-float h-full w-full">{isDay ? <Sun /> : <Moon />}</div>
)

export default SkyAnimation
