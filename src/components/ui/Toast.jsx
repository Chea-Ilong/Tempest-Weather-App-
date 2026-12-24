import { useEffect } from "react"

/** One short message at a time. Stays longer when it carries an action such as Undo. */
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(onClose, toast.action ? 7000 : 3500)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  return (
    <div role="status" aria-live="polite">
      {toast && (
        <div
          key={toast.id}
          className="toast fixed bottom-6 left-1/2 z-50 flex min-h-12 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-4 rounded-xl border border-line bg-raised px-4 text-sm shadow-[0_12px_32px_rgb(0_0_0/0.4)]"
        >
          <span>{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action.run()
                onClose()
              }}
              className="press -mr-2 h-9 rounded-lg px-3 font-medium text-sun hover:bg-line"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
