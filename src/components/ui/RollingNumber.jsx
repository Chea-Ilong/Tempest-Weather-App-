const DIGITS = "0123456789"

/** A number whose digits roll to their new value, like a mechanical counter. */
export default function RollingNumber({ value, suffix = "", label }) {
  const characters = String(Math.abs(value)).split("")
  return (
    <span className="inline-flex leading-none">
      <span className="sr-only">{label ?? `${value}${suffix}`}</span>
      <span aria-hidden="true" className="inline-flex">
        {value < 0 && <span>−</span>}
        {characters.map((digit, index) => (
          // Keyed from the right so the ones column stays the ones column.
          <span key={characters.length - index} className={`relative inline-block h-[1em] overflow-hidden ${digit === "1" ? "w-[0.44em]" : "w-[0.6em]"}`}>
            <span className="roll absolute inset-x-0 top-0 flex flex-col text-center" style={{ transform: `translateY(${-digit * 10}%)` }}>
              {[...DIGITS].map((number) => (
                <span key={number} className="block h-[1em] leading-none">
                  {number}
                </span>
              ))}
            </span>
          </span>
        ))}
        {suffix && <span>{suffix}</span>}
      </span>
    </span>
  )
}
