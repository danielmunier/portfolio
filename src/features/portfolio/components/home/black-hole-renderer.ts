/**
 * A black hole drawn with 0s and 1s, in two passes: light rays are bent around
 * the hole on a tiny grid (one pixel per digit), then each cell of that grid
 * becomes a digit. The heavy math runs once per digit, not once per pixel.
 */

const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`

const FIELD = `
precision highp float;
uniform vec2 uGrid;
uniform float uAspect, uTime, uDistance, uTilt, uRoll, uCenterY;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

// Gas near the hole orbits faster. Two copies fade into each other so the
// spiral never winds up into noise.
float gas(float r, float angle) {
  float speed = 3.4 / pow(r, 1.5);
  float total = 0.0;
  for (int i = 0; i < 2; i++) {
    float phase = fract(uTime / 14.0 + float(i) * 0.5);
    float a = angle + speed * phase * 14.0;
    vec2 p = vec2(cos(a), sin(a));
    float n = noise(p * 2.2 + r * 1.7 + float(i) * 9.0) * 0.55
            + noise(vec2(r * 7.0, dot(p, vec2(1.3, 0.7)) + float(i) * 5.0)) * 0.45;
    total += n * (1.0 - abs(phase * 2.0 - 1.0));
  }
  return total;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uGrid * 2.0 - 1.0;
  uv.y -= uCenterY;
  uv.x *= uAspect;
  float cr = cos(uRoll), sr = sin(uRoll);
  uv = mat2(cr, sr, -sr, cr) * uv;

  vec3 eye = uDistance * vec3(0.0, sin(uTilt), -cos(uTilt));
  vec3 forward = normalize(-eye);
  vec3 right = vec3(1.0, 0.0, 0.0);
  vec3 up = cross(forward, right);
  vec3 p = eye;
  vec3 v = normalize(forward * 1.75 + right * uv.x + up * uv.y);
  float h2 = dot(cross(p, v), cross(p, v));

  float light = 0.0, heat = 0.0, open = 1.0, nearest = 100.0;
  bool fell = false;

  for (int i = 0; i < 170; i++) {
    float r = length(p);
    nearest = min(nearest, r);
    if (r < 1.0) { fell = true; break; }
    if (r > uDistance + 6.0) break;
    float dt = clamp(r * 0.1, 0.03, 0.7);
    v += -1.5 * h2 * p / pow(r, 5.0) * dt;
    vec3 next = p + v * dt;

    if (p.y * next.y < 0.0) {
      vec3 hit = mix(p, next, p.y / (p.y - next.y));
      float d = length(hit.xz);
      if (d > 2.4 && d < 9.5) {
        float edge = smoothstep(2.4, 2.9, d) * smoothstep(9.5, 4.5, d);
        float density = edge * (0.25 + 1.1 * gas(d, atan(hit.z, hit.x)));
        vec3 spin = normalize(vec3(-hit.z, 0.0, hit.x));
        // The side coming towards the eye is brighter.
        float beam = pow(1.0 + 0.5 * dot(spin, -normalize(v)), 2.6);
        float glow = density * beam * pow(2.9 / d, 1.5) * 1.5;
        light += open * glow;
        heat += open * glow * smoothstep(5.0, 2.4, d);
        open *= 1.0 - clamp(density * 0.75, 0.0, 0.9);
      }
    }
    p = next;
  }

  // Light that circles the hole before escaping: the thin ring at its edge.
  if (!fell) light += open * 0.5 * smoothstep(1.75, 1.5, nearest);

  float star = 0.0;
  if (!fell) {
    vec2 cell = floor(gl_FragCoord.xy);
    float seed = hash(cell * 0.137);
    star = step(0.986, seed) * (0.35 + 0.65 * sin(uTime * (0.4 + seed) + seed * 900.0));
    star = max(star, 0.0) * open * 0.4;
  }
  gl_FragColor = vec4(min(light, 2.0) * 0.5, min(heat, 2.0) * 0.5, star, 1.0);
}`

const DIGITS = `
precision highp float;
uniform sampler2D uField;
uniform vec2 uGrid, uSize;
uniform float uCell, uTime, uFade;
uniform vec3 uBackground, uColor, uHot;

float hash(vec2 p) {
  p = fract(p * vec2(233.34, 851.73));
  p += dot(p, p + 23.45);
  return fract(p.x * p.y);
}

// 3x5 pixel glyphs inside a 4x6 cell.
float glyph(vec2 at, float one) {
  if (at.x > 2.5 || at.y > 4.5) return 0.0;
  if (one > 0.5) {
    if (at.y < 0.5) return 1.0;
    if (abs(at.x - 1.0) < 0.5) return 1.0;
    return (at.x < 0.5 && at.y > 2.5 && at.y < 3.5) ? 1.0 : 0.0;
  }
  return (abs(at.x - 1.0) < 0.5 && at.y > 0.5 && at.y < 3.5) ? 0.0 : 1.0;
}

void main() {
  vec2 unit = floor(gl_FragCoord.xy / uCell);
  vec2 cell = floor(unit / vec2(4.0, 6.0));
  vec2 at = unit - cell * vec2(4.0, 6.0);
  vec3 field = texture2D(uField, (cell + 0.5) / uGrid).rgb;
  float light = field.r * 2.0;
  float seed = hash(cell);
  float tick = floor(uTime * (0.6 + seed * 1.8 + min(light, 1.0) * 5.0) + seed * 20.0);
  float ink = glyph(at, step(0.5, hash(cell + tick * 0.31)));

  float level = pow(clamp(light, 0.0, 1.0), 0.85);
  vec3 tint = mix(uColor * 0.55, uColor, smoothstep(0.05, 0.5, level));
  tint = mix(tint, uHot, smoothstep(0.55, 1.3, field.g * 2.0));

  // A soft halo behind the digits, from the same grid read smoothly.
  vec2 uv = gl_FragCoord.xy / uSize;
  float halo = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7854;
    vec2 d = vec2(cos(a), sin(a) * 0.67) / uGrid;
    halo += texture2D(uField, uv + d * 2.5).r + texture2D(uField, uv + d * 6.0).r * 0.6;
  }

  vec3 color = uBackground;
  color += uColor * halo * 0.045;
  color = mix(color, tint, ink * clamp(level * 1.25 + field.b, 0.0, 1.0));
  gl_FragColor = vec4(mix(uBackground, color, uFade), 1.0);
}`

export type BlackHoleFrame = {
  time: number
  /** Eye distance, in hole radii. */
  distance: number
  tilt: number
  roll: number
  /** 0 hides everything, 1 shows everything. */
  fade: number
}

type Rgb = [number, number, number]

type Palette = { background: Rgb; color: Rgb; hot: Rgb }

function createProgram(gl: WebGLRenderingContext, fragment: string) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, "position")
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null

  const locations = new Map<string, WebGLUniformLocation | null>()
  return {
    program,
    uniform(name: string) {
      if (!locations.has(name)) {
        locations.set(name, gl.getUniformLocation(program, name))
      }
      return locations.get(name) ?? null
    },
  }
}

/** Returns null when WebGL is missing; the page works without the hole. */
export function createBlackHole(canvas: HTMLCanvasElement, palette: Palette) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false })
  if (!gl) return null
  const field = createProgram(gl, FIELD)
  const digits = createProgram(gl, DIGITS)
  if (!field || !digits) return null

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ] as const) {
    gl.texParameteri(gl.TEXTURE_2D, name, value)
  }
  const buffer = gl.createFramebuffer()

  let cell = 1
  let cols = 1
  let rows = 1

  return {
    resize(width: number, height: number, ratio: number) {
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      // Glyph pixels stay whole device pixels, so the digits are always sharp.
      cell = Math.max(1, Math.round(ratio * (width < 700 ? 1 : 1.4)))
      cols = Math.ceil(canvas.width / (cell * 4))
      rows = Math.ceil(canvas.height / (cell * 6))
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        cols,
        rows,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null
      )
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0
      )
    },

    draw({ time, distance, tilt, roll, fade }: BlackHoleFrame) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
      gl.viewport(0, 0, cols, rows)
      gl.useProgram(field.program)
      gl.uniform2f(field.uniform("uGrid"), cols, rows)
      gl.uniform1f(field.uniform("uAspect"), canvas.width / canvas.height)
      gl.uniform1f(field.uniform("uTime"), time)
      gl.uniform1f(field.uniform("uDistance"), distance)
      gl.uniform1f(field.uniform("uTilt"), tilt)
      gl.uniform1f(field.uniform("uRoll"), roll)
      gl.uniform1f(field.uniform("uCenterY"), 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(digits.program)
      gl.uniform2f(digits.uniform("uGrid"), cols, rows)
      gl.uniform2f(digits.uniform("uSize"), canvas.width, canvas.height)
      gl.uniform1f(digits.uniform("uCell"), cell)
      gl.uniform1f(digits.uniform("uTime"), time)
      gl.uniform1f(digits.uniform("uFade"), fade)
      gl.uniform3fv(digits.uniform("uBackground"), palette.background)
      gl.uniform3fv(digits.uniform("uColor"), palette.color)
      gl.uniform3fv(digits.uniform("uHot"), palette.hot)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
