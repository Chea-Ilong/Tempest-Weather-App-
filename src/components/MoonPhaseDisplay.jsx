import { useId } from "react"
import { getMoonPhasePath } from "../weather"

const craters = [
  [42, 37, 7],
  [63, 31, 4],
  [86, 39, 7],
  [99, 57, 4],
  [89, 73, 9],
  [68, 91, 5],
  [47, 80, 8],
  [31, 60, 5],
  [95, 94, 4],
  [61, 57, 3],
]

const microCraters = [
  [35, 43, 1.5],
  [53, 27, 1.2],
  [73, 39, 1.8],
  [94, 48, 1.4],
  [105, 69, 1.6],
  [79, 62, 1.3],
  [57, 70, 1.7],
  [38, 91, 1.2],
  [59, 99, 1.4],
  [83, 101, 1.5],
]

const maria = [
  "M27 48c7-12 19-18 30-14 7 3 9 11 5 18-6 10-27 10-35-4Z",
  "M66 28c12-5 28 1 34 12 5 9-4 17-15 15-10-2-15-12-19-27Z",
  "M59 56c13-8 32-3 39 9 6 11-2 25-16 27-15 2-30-7-30-20 0-7 2-12 7-16Z",
  "M30 72c8-7 21-5 27 4 7 11 0 24-11 26-12 1-23-10-22-20 0-4 2-7 6-10Z",
]

const phaseStars = [
  [7, 22, 1.2],
  [14, 96, 0.8],
  [30, 8, 0.7],
  [98, 9, 1],
  [119, 31, 0.8],
  [121, 94, 1.1],
  [108, 119, 0.7],
  [22, 118, 1],
]

const MoonPhaseDisplay = ({ moonPhase, illumination, moonName }) => {
  const id = useId().replaceAll(":", "")
  const illuminationPercent = Math.round((Number.isFinite(illumination) ? illumination : 0.5) * 100)
  const illuminatedPath = getMoonPhasePath(moonPhase)
  const isWaxing = Number.isFinite(moonPhase) && moonPhase > 0 && moonPhase <= 0.5

  return (
    <div className="rounded-2xl bg-slate-950/15 p-4">
      <h3 className="mb-2 text-lg font-semibold text-white">Moon Phase</h3>
      <div className="flex flex-col items-center">
        <div className="relative mb-3 w-full max-w-52">
          <svg
            viewBox="0 0 128 128"
            role="img"
            aria-label={`${moonName}, ${illuminationPercent}% illuminated`}
            className="aspect-square w-full drop-shadow-[0_12px_20px_rgba(15,10,35,0.35)]"
          >
            <title>{`${moonName}, ${illuminationPercent}% illuminated`}</title>
            <defs>
              <radialGradient id={`${id}-shadow`} cx="38%" cy="32%" r="72%">
                <stop offset="0%" stopColor="#686270" />
                <stop offset="72%" stopColor="#4c4856" />
                <stop offset="100%" stopColor="#373440" />
              </radialGradient>
              <radialGradient id={`${id}-light`} cx="34%" cy="28%" r="78%">
                <stop offset="0%" stopColor="#fff7cb" />
                <stop offset="58%" stopColor="#f1e3a9" />
                <stop offset="100%" stopColor="#c8af6c" />
              </radialGradient>
              <filter id={`${id}-texture`} x="-10%" y="-10%" width="120%" height="120%">
                <feTurbulence type="fractalNoise" baseFrequency="0.085" numOctaves="4" seed="12" result="noise" />
                <feColorMatrix in="noise" type="saturate" values="0" result="grayNoise" />
                <feComponentTransfer in="grayNoise" result="stoneNoise">
                  <feFuncR type="linear" slope="0.4" intercept="0.5" />
                  <feFuncG type="linear" slope="0.38" intercept="0.52" />
                  <feFuncB type="linear" slope="0.34" intercept="0.56" />
                  <feFuncA type="table" tableValues="0 0.28" />
                </feComponentTransfer>
                <feComposite in="stoneNoise" in2="SourceAlpha" operator="in" result="clippedStoneNoise" />
                <feBlend in="SourceGraphic" in2="clippedStoneNoise" mode="multiply" />
              </filter>
              <filter id={`${id}-shadow-texture`} x="-10%" y="-10%" width="120%" height="120%">
                <feTurbulence type="fractalNoise" baseFrequency="0.075" numOctaves="3" seed="21" result="shadowNoise" />
                <feColorMatrix in="shadowNoise" type="saturate" values="0" result="grayShadowNoise" />
                <feComponentTransfer in="grayShadowNoise" result="softShadowNoise">
                  <feFuncR type="linear" slope="0.3" intercept="0.5" />
                  <feFuncG type="linear" slope="0.3" intercept="0.5" />
                  <feFuncB type="linear" slope="0.3" intercept="0.5" />
                  <feFuncA type="table" tableValues="0 0.16" />
                </feComponentTransfer>
                <feComposite in="softShadowNoise" in2="SourceAlpha" operator="in" result="clippedShadowNoise" />
                <feBlend in="SourceGraphic" in2="clippedShadowNoise" mode="multiply" />
              </filter>
              <clipPath id={`${id}-moon`}>
                <circle cx="64" cy="64" r="50" />
              </clipPath>
              <clipPath id={`${id}-light-clip`}>
                <path d={illuminatedPath} />
              </clipPath>
            </defs>

            {phaseStars.map(([cx, cy, radius], index) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={radius} fill="#fff" opacity={0.35 + (index % 3) * 0.18} />
            ))}

            <circle
              cx="64"
              cy="64"
              r="50"
              fill={`url(#${id}-shadow)`}
              stroke="#a39cab"
              strokeOpacity="0.6"
              filter={`url(#${id}-shadow-texture)`}
            />
            <g clipPath={`url(#${id}-moon)`} fill="#292631" opacity="0.3">
              {maria.map((path) => <path key={path} d={path} />)}
            </g>
            <g
              clipPath={`url(#${id}-moon)`}
              fill="none"
              stroke="#948e9e"
              strokeWidth="0.55"
              strokeOpacity="0.2"
            >
              {maria.map((path) => <path key={path} d={path} />)}
            </g>
            <g clipPath={`url(#${id}-moon)`}>
              {craters.map(([cx, cy, radius]) => (
                <g key={`${cx}-${cy}`} opacity="0.18">
                  <circle cx={cx} cy={cy} r={radius} fill="#26232e" />
                  <circle cx={cx - radius * 0.18} cy={cy - radius * 0.18} r={radius * 0.72} fill="#8d8793" />
                </g>
              ))}
            </g>

            <g clipPath={`url(#${id}-light-clip)`}>
              <g clipPath={`url(#${id}-moon)`} filter={`url(#${id}-texture)`}>
                <circle cx="64" cy="64" r="50" fill={`url(#${id}-light)`} />
                <g fill="#aa9964" opacity="0.34">
                  {maria.map((path) => <path key={path} d={path} />)}
                </g>
                {craters.map(([cx, cy, radius]) => (
                  <g key={`${cx}-${cy}`}>
                    <circle cx={cx} cy={cy} r={radius} fill="#817449" opacity="0.3" />
                    <circle cx={cx + radius * 0.16} cy={cy + radius * 0.16} r={radius * 0.76} fill="#b7a56c" opacity="0.28" />
                    <circle cx={cx - radius * 0.2} cy={cy - radius * 0.2} r={radius * 0.7} fill="#fff5c8" opacity="0.12" />
                    <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#fff9dc" strokeOpacity="0.25" strokeWidth="0.7" />
                  </g>
                ))}
                {microCraters.map(([cx, cy, radius]) => (
                  <g key={`${cx}-${cy}`}>
                    <circle cx={cx} cy={cy} r={radius} fill="#766a45" opacity="0.34" />
                    <circle cx={cx - 0.35} cy={cy - 0.35} r={radius * 0.55} fill="#fff4bf" opacity="0.2" />
                  </g>
                ))}
              </g>
            </g>

            <circle cx="64" cy="64" r="50" fill="none" stroke="#eee4bd" strokeOpacity="0.48" />
          </svg>
          <span className="absolute bottom-1 right-0 rounded-full bg-slate-950/75 px-2.5 py-1 text-xs text-white shadow-lg backdrop-blur-sm">
            {illuminationPercent}% visible
          </span>
        </div>
        <div className="text-center">
          <p className="text-lg font-medium text-white">{moonName}</p>
          <p className="text-sm text-blue-100">
            {illuminationPercent < 10
              ? "Dark skies, ideal for stargazing"
              : illuminationPercent > 90
                ? "Bright moonlight and high visibility"
                : `${isWaxing ? "Growing" : "Fading"} moonlight`}
          </p>
        </div>
      </div>
    </div>
  )
}

export default MoonPhaseDisplay
