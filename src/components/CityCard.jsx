import { formatTemperature, formatTime, formatWind, locationLabel } from "../weather"

const CityCard = ({ location, cityWeather, unit, onRemove, onSelect }) => (
  <article className="overflow-hidden rounded-2xl border border-white/15 bg-white/10 shadow-lg backdrop-blur-xl">
    <button
      type="button"
      onClick={onSelect}
      className="block min-h-44 w-full p-5 text-left hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold">{locationLabel(location)}</h3>
          <p className="mt-1 text-sm text-blue-100">
            {formatTime(cityWeather.dt, cityWeather.timezone)} local time
          </p>
        </div>
        <p className="text-3xl font-bold">{formatTemperature(cityWeather.main.temp, unit)}</p>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <img
          src={`https://openweathermap.org/img/wn/${cityWeather.weather[0].icon}@2x.png`}
          alt=""
          className="h-14 w-14"
        />
        <p className="capitalize">{cityWeather.weather[0].description}</p>
      </div>
      <div className="mt-3 flex gap-4 text-sm text-blue-100">
        <span>Humidity {cityWeather.main.humidity}%</span>
        <span>Wind {formatWind(cityWeather.wind.speed, unit)}</span>
      </div>
    </button>
    <div className="flex justify-end border-t border-white/10 px-4 py-2">
      <button
        type="button"
        onClick={onRemove}
        className="min-h-10 rounded-lg px-3 text-sm text-blue-100 hover:bg-red-950/30 hover:text-red-100"
        aria-label={`Remove ${location.name} from saved locations`}
      >
        Remove
      </button>
    </div>
  </article>
)

export default CityCard
