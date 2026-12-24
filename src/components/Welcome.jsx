import { LocateFixed } from "lucide-react"

export default function Welcome({ onLocate, locating }) {
  return (
    <section className="on-sky max-w-[620px] md:pt-12">
      <h1 className="rise font-display text-[40px] leading-[1.05] font-medium text-balance sm:text-6xl sm:tracking-[-0.03em]">
        Drag through tomorrow before it happens
      </h1>
      <p className="rise mt-5 max-w-[34rem] text-lg leading-7" style={{ "--step": 2 }}>
        Search for a city and Tempest paints its sky. Then move through the next 24 hours to see when the rain, wind and light change.
      </p>
      <button
        type="button"
        onClick={onLocate}
        disabled={locating}
        className="rise press mt-8 inline-flex h-12 items-center gap-2 rounded-[10px] bg-ink px-5 font-medium text-page [text-shadow:none] hover:bg-white disabled:opacity-70"
        style={{ "--step": 4 }}
      >
        <LocateFixed aria-hidden="true" size={18} strokeWidth={1.5} />
        {locating ? "Finding you" : "Use my location"}
      </button>
    </section>
  )
}
