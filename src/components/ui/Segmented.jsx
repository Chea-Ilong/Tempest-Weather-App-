/** A row of equal options with a highlight that slides to the chosen one. */
export default function Segmented({ label, options, value, onChange, className = "" }) {
  const index = options.findIndex((option) => option.value === value)
  return (
    <div role="group" aria-label={label} className={`relative grid auto-cols-fr grid-flow-col rounded-[10px] p-1 ${className}`}>
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 rounded-md bg-ink transition-transform duration-300"
        style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          aria-label={option.label}
          onClick={() => onChange(option.value)}
          className={`relative h-8 px-3 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
            option.value === value ? "text-page" : "text-ink hover:text-white"
          }`}
        >
          {option.short ?? option.label}
        </button>
      ))}
    </div>
  )
}
