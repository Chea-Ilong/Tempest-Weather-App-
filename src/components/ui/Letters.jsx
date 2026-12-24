/** Text that rises in letter by letter. Screen readers get it as one string. */
export default function Letters({ text }) {
  let step = 0
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, index) => (
          <span key={`${word}-${index}`}>
            {index > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter, position) => (
                <span key={position} className="letter" style={{ "--step": Math.min(step++, 24) }}>
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  )
}
