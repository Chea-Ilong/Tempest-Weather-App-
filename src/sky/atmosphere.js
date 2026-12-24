import fragmentSource from "./atmosphere.frag?raw"

const VERTEX = "attribute vec2 position; void main() { gl_Position = vec4(position, 0.0, 1.0); }"

const UNIFORMS = [
  "resolution", "time", "drift", "zenith", "mid", "horizon", "lit", "shade", "sunColor",
  "sun", "moon", "quiet", "moonPhase", "daylight", "stars", "cloud", "fog", "flash", "flashX",
]

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

/** Draws sky, sun, moon, stars, clouds and fog on the GPU. Returns null where WebGL is missing. */
export function createAtmosphere(canvas) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" })
  if (!gl) return null

  let program
  let locations
  const setup = () => {
    program = gl.createProgram()
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentSource))
    gl.linkProgram(program)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "position")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    locations = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]))
  }

  try {
    setup()
  } catch (caught) {
    console.warn("Sky shader unavailable, using the simple sky:", caught)
    return null
  }

  const onLost = (event) => event.preventDefault()
  canvas.addEventListener("webglcontextlost", onLost)
  canvas.addEventListener("webglcontextrestored", setup)

  return {
    resize(width, height) {
      canvas.width = Math.max(1, Math.round(width))
      canvas.height = Math.max(1, Math.round(height))
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    draw(values) {
      if (gl.isContextLost()) return
      gl.uniform2f(locations.resolution, canvas.width, canvas.height)
      for (const [name, value] of Object.entries(values)) {
        if (Array.isArray(value)) gl[`uniform${value.length}fv`](locations[name], value)
        else gl.uniform1f(locations[name], value)
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", setup)
      gl.deleteProgram(program)
    },
  }
}
