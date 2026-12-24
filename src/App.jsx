import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Activities from "./components/Activities"
import Conditions from "./components/Conditions"
import CurrentConditions from "./components/CurrentConditions"
import DailyForecast from "./components/DailyForecast"
import Header from "./components/Header"
import Light from "./components/Light"
import MapSection from "./components/MapSection"
import SavedPlaces from "./components/SavedPlaces"
import Timeline from "./components/Timeline"
import Toast from "./components/ui/Toast"
import Welcome from "./components/Welcome"
import { useMotion } from "./hooks/useMotion"
import { useRecentPlaces, useSavedPlaces } from "./hooks/usePlaces"
import { useTimeline } from "./hooks/useTimeline"
import { useWeather } from "./hooks/useWeather"
import { processDailyForecast } from "./lib/forecast"
import { findPlace } from "./lib/geolocation"
import { readStorage, writeStorage } from "./lib/storage"
import { defaultScene } from "./lib/scene"
import { buildTimeline, samplePoint, sampleScene } from "./lib/timeline"
import Sky from "./sky/Sky"

// Stands in for a timeline until a place is loaded.
const NO_POINTS = [{ time: 0 }, { time: 1 }]

function ErrorBar({ message, onRetry }) {
  return (
    <div role="alert" className="rise relative z-20 mx-auto mt-4 flex min-h-12 w-[calc(100%-32px)] max-w-[620px] items-center justify-between gap-4 rounded-xl border border-alert/40 bg-page/85 px-4 text-[15px]">
      <p className="py-3">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="press -mr-2 h-9 rounded-lg px-3 font-medium text-alert hover:bg-line">
          Retry
        </button>
      )}
    </div>
  )
}

const LoadingLine = () => (
  <div role="status" className="absolute inset-x-0 top-0 z-40 h-0.5 overflow-hidden">
    <span className="sr-only">Loading weather</span>
    <span aria-hidden="true" className="travel block h-full w-2/5 bg-ink" />
  </div>
)

/**
 * The hero and everything under it. One sky stays mounted from the welcome screen on,
 * so opening or changing a place glides from one sky to the next.
 */
function Stage({ report, loading, header, status, welcome, unit, moving, saved, onToggleSaved, onShare, children }) {
  const [panel, setPanel] = useState(null)
  const [restingScene] = useState(defaultScene)
  const points = useMemo(() => (report ? buildTimeline(report.current, report.forecast) : NO_POINTS), [report])
  const days = useMemo(() => (report ? processDailyForecast([report.current, ...report.forecast], report.current.timezone) : []), [report])
  const timeline = useTimeline(points)
  const { time } = timeline

  const scene = useMemo(() => {
    if (!report) return restingScene
    const { sunrise, sunset } = report.current.sys
    return sampleScene(points, time, { sunrise, sunset, place: report.place })
  }, [report, points, time, restingScene])
  const point = report ? samplePoint(points, time) : null

  return (
    <>
      <div className="relative isolate flex min-h-[max(100svh,720px)] flex-col">
        <Sky scene={scene} windDeg={point?.windDeg ?? 250} settle={timeline.isNow ? 0.9 : 0.22} playing={moving} ledge={panel} />
        {header}
        {status}
        <main className="relative z-10 mx-auto flex w-full max-w-[1240px] flex-1 flex-col justify-between gap-10 px-4 pt-8 pb-6 sm:px-6 md:pt-12">
          {report ? (
            <>
              <CurrentConditions
                place={report.place}
                point={point}
                today={days[0]}
                isNow={timeline.isNow}
                timezone={report.current.timezone}
                unit={unit}
                saved={saved}
                onToggleSaved={onToggleSaved}
                onShare={onShare}
                onReset={() => timeline.seek(timeline.start)}
              />
              <div ref={setPanel} className="rise rounded-2xl border border-line bg-card/92 p-4 sm:p-6" style={{ "--step": 7 }}>
                <Timeline
                  points={points}
                  timeline={timeline}
                  unit={unit}
                  timezone={report.current.timezone}
                  sunrise={report.current.sys.sunrise}
                  sunset={report.current.sys.sunset}
                />
              </div>
            </>
          ) : (
            !loading && welcome
          )}
        </main>
      </div>

      <div className="mx-auto max-w-[1240px] space-y-16 px-4 pb-16 sm:px-6">
        {report && (
          <>
            <div className="grid gap-4 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
              <DailyForecast days={days} unit={unit} timezone={report.current.timezone} />
              <Conditions point={points[0]} unit={unit} />
            </div>
            <Activities weather={report.current} />
            <Light weather={report.current} moving={moving} />
            <MapSection lat={report.place.lat} lon={report.place.lon} moving={moving} />
          </>
        )}
        {children}
      </div>
    </>
  )
}

export default function App() {
  const [moving, toggleMotion] = useMotion()
  const [unit, setUnit] = useState(() => (readStorage("weatherUnit", "metric") === "imperial" ? "imperial" : "metric"))
  const [recent, remember] = useRecentPlaces()
  const saved = useSavedPlaces()
  const [toast, setToast] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locateError, setLocateError] = useState("")
  const { report, loading, error, load, retry } = useWeather({ fallbackPlace: recent[0], onLoaded: remember })

  const notify = useCallback((message, action) => setToast({ id: Date.now(), message, action }), [])
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => writeStorage("weatherUnit", unit), [unit])

  useEffect(() => {
    document.title = report ? `${report.place.name} weather · Tempest` : "Tempest Weather"
  }, [report])

  const select = useCallback(
    (place) => {
      setLocateError("")
      window.scrollTo({ top: 0, behavior: moving ? "smooth" : "auto" })
      load(place)
    },
    [load, moving],
  )

  const locate = async () => {
    setLocating(true)
    setLocateError("")
    try {
      select(await findPlace())
    } catch (caught) {
      setLocateError(caught.message)
    } finally {
      setLocating(false)
    }
  }

  const removeSaved = (place) => {
    const index = saved.remove(place)
    notify(`${place.name} removed`, { label: "Undo", run: () => savedRef.current.add(place, index) })
  }

  // Undo runs seconds later, so it needs the list as it is then.
  const savedRef = useRef(saved)
  useEffect(() => {
    savedRef.current = saved
  })

  const toggleSaved = () => {
    if (saved.has(report.place)) removeSaved(report.place)
    else {
      saved.add(report.place)
      notify(`${report.place.name} saved`)
    }
  }

  const share = async () => {
    const data = { title: `${report.place.name} weather`, url: window.location.href }
    try {
      if (navigator.share) await navigator.share(data)
      else {
        await navigator.clipboard.writeText(data.url)
        notify("Link copied")
      }
    } catch (caught) {
      if (caught.name !== "AbortError") notify("The link could not be copied")
    }
  }

  const header = (
    <Header
      unit={unit}
      onUnitChange={setUnit}
      moving={moving}
      onToggleMotion={toggleMotion}
      recent={recent}
      onSelect={select}
      onLocate={locate}
      locating={locating}
    />
  )
  const status = (
    <>
      {loading && <LoadingLine />}
      {error ? <ErrorBar message={error} onRetry={retry} /> : locateError && <ErrorBar message={locateError} />}
    </>
  )

  return (
    <div className="overflow-x-clip">
      <Stage
        report={report}
        loading={loading}
        header={header}
        status={status}
        welcome={<Welcome onLocate={locate} locating={locating} />}
        unit={unit}
        moving={moving}
        saved={Boolean(report) && saved.has(report.place)}
        onToggleSaved={toggleSaved}
        onShare={share}
      >
        <SavedPlaces entries={saved.entries} unit={unit} onSelect={select} onRemove={removeSaved} />
      </Stage>

      <footer className="mx-auto max-w-[1240px] border-t border-line px-4 py-8 text-sm text-faint sm:px-6">
        Weather data by OpenWeather. All times are local to each place
      </footer>
      <Toast toast={toast} onClose={closeToast} />
    </div>
  )
}
