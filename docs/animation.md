# Animation

Motion in Tempest shows the weather or explains a change. Everything that loops can be paused.

## From weather to sky

A scene is a small object of numbers. `sceneFromPoint` in `src/lib/scene.js` makes one from a reading:

| Value | Range | Comes from |
| --- | --- | --- |
| `cloud` | 0 to 1 | Cloud cover, raised when it rains or snows |
| `rain`, `snow` | 0 to 1 | Condition code and millimetres per hour |
| `fog` | 0 to 1 | Condition code and visibility |
| `thunder` | 0 or 1 | Condition code |
| `windSpeed` | m/s | Wind speed |
| `windX` | m/s, signed | Sideways part of the wind, as seen facing north |
| `frost` | 0 to 1 | Temperature around freezing |
| `sunAngle` | radians | Sunrise and sunset: 0 is sunrise, π/2 midday, π sunset |
| `moonPhase` | 0 to 1 | Date: 0 is new moon, 0.5 full moon |
| `seed` | integer | Coordinates, which decide the shape of the hills |

Because a scene is only numbers, any two can be blended. That is what makes dragging through a day smooth.

## Drawing

`src/sky/engine.js` runs one loop and draws two stacked canvases.

**WebGL, at half resolution** (`atmosphere.frag`): sky colours, stars, sun, moon, clouds and fog. Clouds are layered noise that travels with the wind, lit from the side facing the sun or moon.

**Canvas 2D, at full resolution:**

| File | Draws |
| --- | --- |
| `landscape.js` | Hills, trees that lean with the gusts, turbines, and a cabin whose windows light up at night |
| `particles.js` | Rain with splashes on the forecast panel, snow, leaves in strong wind, birds in fair weather, and shooting stars |
| `lightning.js` | Branching bolts that also light the clouds |

Without WebGL, the engine draws a plain gradient sky and the sun on the 2D canvas. The landscape and weather still work.

### Easing

The engine eases the current scene toward its target on every frame. `settle` is roughly how many seconds that takes: 0.9 for a new place, 0.22 while dragging so the sky keeps up with your hand. The sun always takes the short way round its circle.

### Artistic licence

- The moon sits opposite the sun. Its phase is right, its position is not.
- Sunrise and sunset for today are reused for tomorrow.
- Rotor speed follows the wind but is slowed down to look calm.

## Interface motion

These use CSS, in `src/styles/motion.css`, with one easing curve.

| Class or component | Use |
| --- | --- |
| `Reveal` with `part` and `grow` | Sections that appear on scroll, then their rows and bars in order |
| `RollingNumber` | Digits that roll to a new value |
| `Letters` | Place names that rise in letter by letter |
| `rise`, `pop`, `press` | Entrances, menus, and the press of a button |
| `needle`, `waver` | The wind vane swings to its bearing, then wavers more in gusty wind |
| `draw`, `bar-rise` | The temperature line and the rain bars |

`useTween` eases single numbers in React, for the sun on its arc and the light on the moon.

## Accessibility

- The pause button in the header stops all ambient motion. The choice is remembered.
- With "reduce motion" on in the system settings, the app starts paused.
- A paused sky still updates when you drag, one still frame at a time.
- Lightning is one soft swell every 4.5 seconds or more. WCAG allows up to three flashes a second.
- Behind the headline the shader limits brightness, so white text stays readable over clouds.

## Performance

- The loop stops when the sky is scrolled out of view or the tab is hidden.
- After about 45 slow frames the engine lowers the resolution of the WebGL layer, down to 20%.
- Rain and snow are drawn in three batches by depth, not one call per drop.
- CSS animations move only `transform`, `opacity` and line dashes, so they never trigger layout.

## Add an effect

1. Add a number to the object returned by `sceneFromPoint`, and to `defaultScene`.
2. Read it from `frame.scene` in `particles.js`, or pass it to the shader in `engine.js` and add its name to `UNIFORMS` in `atmosphere.js`.
3. Scale the effect by that number, so it fades in and out as you drag.
4. Add a test in `src/lib/scene.test.js` that the right weather switches it on.
