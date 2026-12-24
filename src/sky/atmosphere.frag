precision highp float;

uniform vec2 resolution;
uniform float time;
uniform float drift;      // distance the wind has carried the clouds
uniform vec3 zenith, mid, horizon, lit, shade, sunColor;
uniform vec2 sun, moon;   // positions in height units, y up
uniform vec2 quiet;       // where the text ends and the full-strength sky begins, 0 to 1 across
uniform float moonPhase, daylight, stars, cloud, fog, flash, flashX;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

const mat2 TURN = mat2(0.8, 0.6, -0.6, 0.8);

float fbm(vec2 p) {
  float sum = 0.0, size = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += size * noise(p);
    p = TURN * p * 2.03 + 11.7;
    size *= 0.5;
  }
  return sum;
}

// Cloud thickness at a point. The slow offset makes clouds billow as well as travel.
float cloudAt(vec2 p, float scale, float speed, float seed) {
  vec2 q = vec2(p.x * scale - drift * speed, p.y * scale * 1.9) + seed;
  q += 0.35 * vec2(noise(q * 1.3 + time * 0.02), noise(q * 1.3 + 7.0 - time * 0.017));
  float cover = mix(0.78, 0.26, cloud);
  return smoothstep(cover, cover + mix(0.26, 0.5, cloud), fbm(q));
}

vec3 paintClouds(vec3 color, vec2 p, float scale, float speed, float seed, float strength, vec2 light) {
  float density = cloudAt(p, scale, speed, seed);
  if (density < 0.004) return color;
  vec2 toLight = normalize(light - p + 0.0001) * 0.07 / scale * 1.6;
  float towards = cloudAt(p + toLight, scale, speed, seed);
  float bright = clamp(0.58 + (density - towards) * 1.25 - density * 0.22, 0.0, 1.0);
  vec3 tint = mix(shade, lit, bright);
  // Thin edges near the light glow.
  float rim = exp(-3.2 * distance(p, light)) * (1.0 - density) * density * 4.0;
  tint += rim * mix(vec3(0.16, 0.18, 0.24), sunColor, daylight) * 0.5;
  tint += flash * vec3(0.62, 0.68, 0.85) * exp(-1.6 * abs(p.x - flashX)) * (0.35 + density * 0.65);
  return mix(color, tint, density * strength);
}

vec3 paintMoon(vec3 color, vec2 p) {
  vec2 d = (p - moon) / 0.052;
  float r = length(d);
  float night = 1.0 - daylight;
  float full = 0.5 - 0.5 * cos(6.28318 * moonPhase);
  color += vec3(0.55, 0.64, 0.85) * exp(-r * 0.55) * 0.34 * full * night;
  if (r > 1.05) return color;
  vec3 normal = vec3(d, sqrt(max(0.0, 1.0 - r * r)));
  float angle = 6.28318 * moonPhase;
  float light = smoothstep(-0.06, 0.22, dot(normal, vec3(sin(angle), 0.0, -cos(angle))));
  float seas = smoothstep(0.42, 0.66, fbm(d * 1.6 + 3.0));
  vec3 rock = mix(vec3(0.96, 0.94, 0.88), vec3(0.66, 0.67, 0.70), seas * 0.75);
  vec3 face = mix(color + 0.02, rock, light);
  return mix(color, face, (1.0 - smoothstep(0.96, 1.03, r)) * mix(0.16, 1.0, night));
}

float paintStars(vec2 p) {
  float sum = 0.0;
  for (int i = 0; i < 2; i++) {
    float scale = i == 0 ? 34.0 : 62.0;
    vec2 cell = floor(p * scale), inside = fract(p * scale) - 0.5;
    float pick = hash(cell + float(i) * 31.0);
    vec2 offset = (vec2(hash(cell + 3.1), hash(cell + 9.7)) - 0.5) * 0.7;
    float twinkle = 0.62 + 0.38 * sin(time * (0.8 + pick * 2.4) + pick * 90.0);
    float size = i == 0 ? 0.10 : 0.13;
    sum += step(0.9, pick) * smoothstep(size, 0.0, length(inside - offset)) * twinkle * (i == 0 ? 1.0 : 0.6);
  }
  return sum;
}

void main() {
  vec2 p = gl_FragCoord.xy / resolution.y;
  float h = p.y;

  vec3 color = mix(horizon, mid, smoothstep(0.16, 0.52, h));
  color = mix(color, zenith, smoothstep(0.42, 0.86, h));

  color += paintStars(p) * stars * smoothstep(0.2, 0.6, h) * vec3(0.9, 0.94, 1.0);
  color = paintMoon(color, p);

  float away = distance(p, sun);
  float up = smoothstep(-0.12, 0.1, sun.y - 0.18);
  float clear = 1.0 - smoothstep(0.55, 1.0, cloud) * 0.85;
  color += sunColor * (exp(-away * 3.4) * 0.34 + exp(-away * 11.0) * 0.42) * up * clear;
  color = mix(color, mix(sunColor, vec3(1.0), 0.6), smoothstep(0.050, 0.044, away) * up * (1.0 - smoothstep(0.55, 0.88, max(cloud, fog))));

  vec2 light = mix(moon, sun, step(0.12, daylight));
  float fade = smoothstep(0.12, 0.34, h);
  color = paintClouds(color, p, 1.25, 0.55, 4.0, 0.62 * fade, light);
  color = paintClouds(color, p, 2.05, 1.0, 19.0, 0.9 * fade, light);

  // Fog thickens toward the ground and rolls slowly sideways.
  float bank = fbm(vec2(p.x * 1.6 - drift * 0.5 - time * 0.012, h * 3.4 + time * 0.01));
  float mist = fog * clamp(smoothstep(1.15, 0.1, h) * 0.85 + (bank - 0.42) * 1.1, 0.0, 1.0);
  color = mix(color, mix(horizon, mid, 0.35), mist);

  color += flash * 0.10 * vec3(0.7, 0.76, 0.95);
  // Behind the text, bright areas are compressed so white type keeps at least 4.5:1 contrast.
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float limit = luma > 0.30 ? 0.30 + 0.13 * (1.0 - exp((0.30 - luma) / 0.13)) : luma;
  float calm = 1.0 - smoothstep(quiet.x, quiet.y, gl_FragCoord.x / resolution.x);
  color *= mix(1.0, limit / max(luma, 0.001), calm);

  // A little noise hides banding in the slow gradients.
  color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}
