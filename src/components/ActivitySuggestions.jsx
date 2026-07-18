import { getActivityPlan } from "../weather"

const status = {
  great: ["☀️", "Great outside", "text-emerald-200"],
  caution: ["⚠️", "Plan with care", "text-amber-200"],
  indoors: ["🏠", "Indoor weather", "text-sky-200"],
}

const ActivitySuggestions = ({ weather }) => {
  if (!weather) return null

  const plan = getActivityPlan(weather)
  const [statusIcon, statusLabel, statusColor] = status[plan.status]

  return (
    <div className="space-y-4">
      <header className="rounded-2xl bg-white/10 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-2xl">
            {statusIcon}
          </span>
          <div>
            <p className={`text-xs font-bold uppercase tracking-wider ${statusColor}`}>{statusLabel}</p>
            <h3 className="mt-0.5 text-lg font-bold text-white sm:text-xl">{plan.title}</h3>
          </div>
        </div>
      </header>

      <section aria-labelledby="best-now-heading">
          <h3 id="best-now-heading" className="flex items-center gap-2 font-bold text-white">
            <span aria-hidden="true">✨</span> Best right now
          </h3>
          {plan.outdoor.length ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {plan.outdoor.map((activity) => (
                <article
                  key={activity.name}
                  title={activity.detail}
                  className="flex items-center gap-3 rounded-xl bg-white/10 p-3"
                >
                  <span aria-hidden="true" className="text-2xl">{activity.icon}</span>
                  <h4 className="text-sm font-semibold text-white">{activity.name}</h4>
                  <span className="sr-only">{activity.detail}</span>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-sky-300/10 p-3 text-sm text-sky-100">
              Outdoor activities are paused until conditions improve.
            </p>
          )}
      </section>

      <aside className="flex items-center gap-3 rounded-xl bg-fuchsia-300/10 px-4 py-3">
        <span aria-hidden="true" className="text-2xl">📷</span>
        <p className="text-sm text-blue-100">
          <strong className="text-white">{plan.photography.title}.</strong> {plan.photography.detail}
        </p>
      </aside>
    </div>
  )
}

export default ActivitySuggestions
