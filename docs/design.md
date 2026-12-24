# Design

The sky is the only loud thing on the page. Everything around it is quiet, so the weather reads first.

- **Character:** attentive, airy, a little cinematic
- **World:** a ridge with wind turbines under an open sky
- **Signature:** the turbine, in the scene and in the logo

## Colour

Tokens live in `@theme` in `src/index.css`.

| Token | Value | Use |
| --- | --- | --- |
| `page` | `#0c1016` | Page background. The nearest hill fades into it |
| `card` | `#12171e` | Cards and panels |
| `raised` | `#1b212a` | Menus, active rows, bar tracks |
| `line` | ink at 9% | Hairlines |
| `ink` | `#eef2f6` | Main text and primary buttons |
| `soft` | `#a9b3bf` | Secondary text |
| `faint` | `#808b99` | Captions and small icons |
| `sun` | `#f3b562` | Temperature, sunlight, the current moment |
| `rain` | `#84b8e0` | Rain, snow and blue hour |
| `alert` | `#f08a7e` | Errors |

Colour carries meaning. Amber is always warmth or light, and blue is always water or blue hour. Do not use either as decoration.

Sky colours are separate, in `src/lib/sky-palette.js`. `PAGE` there must match the `page` token.

## Type

- **Bricolage Grotesque** for the place name, large figures and headings
- **Instrument Sans** for everything else

Use weights 400 to 600 and sentence case. Add `tabular` to numbers that change or line up in columns.

## Space and shape

- Spacing follows a 4px grid.
- Cards have a 16px radius, menus 12px, controls 10px.
- Controls are at least 40px tall, or 32px inside a segmented switch.

## Icons

- Weather icons are drawn in `WeatherIcon.jsx` and animated in `styles/icons.css`.
- Other icons come from Lucide, at 16 or 18px with a 1.5 stroke, in a text colour.
- No emoji in the interface.

## Words

- Say what happened and what to do next: "Location access is off. Allow it in your browser, or search for your city".
- Buttons name their action: "Save", "Share", "Play the day".
- No exclamation marks, and no full stop on labels and single-line messages.
