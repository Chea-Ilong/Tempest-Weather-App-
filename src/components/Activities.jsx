import { memo } from "react"
import { Bike, Camera, Coffee, Footprints, MoonStar, Mountain, ShoppingBasket, Telescope, TreePine, Umbrella, Utensils, Waves } from "lucide-react"
import { getActivityPlan } from "../lib/activities"
import Reveal from "./ui/Reveal"

const ICONS = {
  bike: Bike,
  boots: Mountain,
  camera: Camera,
  coffee: Coffee,
  dining: Utensils,
  moon: MoonStar,
  picnic: ShoppingBasket,
  swim: Waves,
  telescope: Telescope,
  tree: TreePine,
  umbrella: Umbrella,
  walk: Footprints,
}

const STATUS = {
  great: ["Good to go", "bg-[#6cc39a]"],
  caution: ["Take care", "bg-sun"],
  indoors: ["Stay in", "bg-alert"],
}

export default memo(function Activities({ weather }) {
  const plan = getActivityPlan(weather)
  const [label, dot] = STATUS[plan.status]
  const ideas = [...plan.outdoor, { icon: "camera", name: plan.photography.title, detail: plan.photography.detail }]

  return (
    <Reveal aria-labelledby="activities-heading" className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <p className="flex items-center gap-2 text-sm text-soft">
          <span aria-hidden="true" className={`size-2 rounded-full ${dot}`} />
          {label}
        </p>
        <h2 id="activities-heading" className="mt-2 font-display text-[28px] leading-[1.15] font-medium text-balance">
          {plan.title}
        </h2>
        <p className="mt-3 max-w-[40ch] text-[15px] leading-6 text-soft">{plan.description}</p>
      </div>
      <ul>
        {ideas.map(({ icon, name, detail }, index) => {
          const Icon = ICONS[icon]
          return (
            <li key={name} className="part flex min-h-16 items-center gap-4 border-t border-line py-3 last:border-b" style={{ "--step": index }}>
              <Icon aria-hidden="true" size={18} strokeWidth={1.5} className="shrink-0 text-soft" />
              <div className="sm:grid sm:flex-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
                <h3 className="text-[15px] font-medium">{name}</h3>
                <p className="text-[15px] text-soft">{detail}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </Reveal>
  )
})
