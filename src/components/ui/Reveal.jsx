import { useShown } from "../../hooks/useShown"

/** Fades a section in as it scrolls into view. Children with `part` or `grow` follow in order. */
export default function Reveal({ className = "", children, ...rest }) {
  const [ref, shown] = useShown()
  return (
    <section ref={ref} data-shown={shown} className={`reveal ${className}`} {...rest}>
      {typeof children === "function" ? children(shown) : children}
    </section>
  )
}
