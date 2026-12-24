import { useCallback, useEffect, useId, useRef, useState } from "react"
import { Clock, LoaderCircle, MapPin, Search } from "lucide-react"
import { usePlaceSearch } from "../hooks/usePlaceSearch"
import { locationKey, locationLabel } from "../lib/format"

/** Search box with suggestions as you type. An empty box offers recent places. */
export default function PlaceSearch({ recent, onSelect, className = "" }) {
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [waiting, setWaiting] = useState(false)
  const inputRef = useRef(null)
  const listId = useId()

  const { status, places, message } = usePlaceSearch(query)
  const typed = query.trim().length >= 2
  const options = typed ? places : recent
  const expanded = open && (options.length > 0 || Boolean(message))

  useEffect(() => {
    const focusOnSlash = (event) => {
      const editing = event.target.closest?.("input, textarea, [contenteditable]")
      if (event.key !== "/" || editing || event.ctrlKey || event.metaKey || event.altKey) return
      event.preventDefault()
      inputRef.current?.focus()
    }
    document.addEventListener("keydown", focusOnSlash)
    return () => document.removeEventListener("keydown", focusOnSlash)
  }, [])

  const choose = useCallback((place) => {
    setQuery("")
    setOpen(false)
    setActive(-1)
    setWaiting(false)
    inputRef.current?.blur()
    onSelect(place)
  }, [onSelect])

  // Enter pressed before the suggestions arrived: take the best match when they do.
  useEffect(() => {
    if (!waiting || status === "loading" || status === "idle") return
    setWaiting(false)
    if (places[0]) choose(places[0])
  }, [waiting, status, places, choose])

  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      if (open) setOpen(false)
      else setQuery("")
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && options.length) {
      event.preventDefault()
      setOpen(true)
      const move = event.key === "ArrowDown" ? 1 : -1
      setActive((previous) => (previous === -1 && move === -1 ? options.length - 1 : (previous + move + options.length) % options.length))
    }
  }

  const submit = (event) => {
    event.preventDefault()
    if (active >= 0 && options[active]) choose(options[active])
    else if (typed && status === "done" && places[0]) choose(places[0])
    else if (typed && status !== "error") setWaiting(true)
    setOpen(true)
  }

  return (
    <form role="search" onSubmit={submit} className={`relative ${className}`}>
      <Search aria-hidden="true" size={18} strokeWidth={1.5} className="pointer-events-none absolute top-3 left-3 text-ink" />
      <input
        ref={inputRef}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(-1)
          setWaiting(false)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-label="City or place"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
        placeholder="Search city or place"
        autoComplete="off"
        spellCheck="false"
        enterKeyHint="search"
        maxLength={80}
        className="h-[42px] w-full rounded-[10px] border border-white/15 bg-page/55 pr-10 pl-10 text-base text-ink transition-colors placeholder:text-ink/75 hover:bg-page/65 focus:border-white/40 focus:bg-page/80 focus:outline-none sm:text-[15px]"
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
        {status === "loading" || waiting ? (
          <LoaderCircle size={18} strokeWidth={1.5} className="animate-spin" />
        ) : (
          !open && <kbd className="hidden rounded border border-white/20 px-1.5 font-sans text-xs text-ink/75 sm:block">/</kbd>
        )}
      </span>

      <div
        hidden={!expanded}
        // Keeps focus in the input so a click on an option lands before blur closes the list.
        onMouseDown={(event) => event.preventDefault()}
        className="pop absolute inset-x-0 top-full z-40 mt-2 rounded-xl border border-line bg-card p-1 shadow-[0_16px_40px_rgb(0_0_0/0.45)]"
      >
        {message ? (
          <p role="status" className="px-3 py-3 text-sm text-soft">
            {message}
          </p>
        ) : (
          <>
            {!typed && <p className="px-3 pt-2 pb-1 text-xs text-faint">Recent</p>}
            <ul id={listId} role="listbox" aria-label={typed ? "Matching places" : "Recent places"}>
              {options.map((place, index) => {
                const Icon = typed ? MapPin : Clock
                return (
                  <li
                    key={locationKey(place)}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={index === active}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(place)}
                    className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${index === active ? "bg-raised" : ""}`}
                  >
                    <Icon aria-hidden="true" size={16} strokeWidth={1.5} className="shrink-0 text-faint" />
                    <span className="min-w-0 truncate">
                      {place.name}
                      <span className="text-faint">{locationLabel(place).slice(place.name.length)}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </form>
  )
}
