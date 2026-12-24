import { useId } from "react"
import { useTween } from "../hooks/useTween"
import { getMoonPhasePath } from "../lib/astronomy"
import { sentenceCase } from "../lib/format"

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

function describe(percent, phase) {
  if (percent < 10) return "Dark sky, good for stargazing"
  if (percent > 90) return "Bright moonlight all night"
  return phase <= 0.5 ? "Growing a little each night" : "Shrinking a little each night"
}

/** Tonight's moon. On reveal the light sweeps from new moon to the current phase. */
export default function MoonPhase({ phase, illumination, name, shown, moving, className = "" }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "")
  const percent = Math.round(illumination * 100)
  const sweep = useTween(shown ? phase : 0, { from: 0, duration: 2000, enabled: moving })
  const path = getMoonPhasePath(sweep)

  return (
    <section aria-labelledby={`${id}-heading`} className={`flex flex-col ${className}`}>
      <h2 id={`${id}-heading`} className="font-display text-xl font-medium">
        Moon
      </h2>
      <div className="flex flex-1 items-center gap-6 pt-4 lg:flex-col lg:justify-center lg:text-center">
        <svg viewBox="12 12 104 104" aria-hidden="true" className="size-32 shrink-0 sm:size-44">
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
                <path d={path} />
              </clipPath>
            </defs>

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
        <div>
          <p className="text-lg font-medium">{sentenceCase(name)}</p>
          <p className="tabular mt-1 text-[15px] text-soft">{percent}% lit</p>
          <p className="mt-1 text-[15px] text-soft">{describe(percent, phase)}</p>
        </div>
      </div>
    </section>
  )
}
