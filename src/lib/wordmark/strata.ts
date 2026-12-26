import { framePath, glyphPath, layoutWordmark } from "./geometry";

/**
 * Paint, in coats, on the slab wordmark.
 *
 * A coarse CPU grid holds how deep each spot has been scraped (0 = finished,
 * 1 = down to the framing). The shader turns depth plus flake noise into one of
 * five coats, so edges chip like paint instead of fading. It draws only while
 * something is changing and stops when the wall is at rest.
 */
export type StrataOptions = {
  canvas: HTMLCanvasElement;
  flakes: HTMLCanvasElement;
  host: HTMLElement;
  /** "worn" keeps the right-hand side half stripped at rest. */
  finish: "worn" | "clean";
  /** When true the owner drives the painting through `setPaint`. */
  manual?: boolean;
  onStripped?: (ratio: number) => void;
};

const CELL = 10;
const COATS = 5;

const VERTEX = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

/** Baked once per size: r = flake offset, g = roller stipple. */
const NOISE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform vec2 uRes; uniform float uDpr;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h2(vec2 p){ return vec2(h1(p), h1(p + 17.7)); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+7.1; a*=.5; } return s; }
float cell(vec2 p){ vec2 i=floor(p), f=fract(p); float d=9., v=0.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); float e=length(g+h2(i+g)-f); if(e<d){ d=e; v=h1(i+g+3.3); } }
  return v; }
void main(){
  vec2 q = uv * uRes / uDpr;
  vec2 w = (vec2(fbm(q*.045), fbm(q*.045+31.)) - .5) * 26. + (vec2(vn(q*.33), vn(q*.33+9.)) - .5) * 5.;
  float flake = cell((q+w)*vec2(.021,.027))*.46 + cell((q+w)*vec2(.062,.075))*.24 + fbm(q*.02)*.34;
  float roll = vn(q*vec2(.9,.12))*.5 + vn(q*vec2(1.7,1.4))*.5;
  o = vec4(flake, roll, 0., 1.);
}`;

const PAINT = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D uMask, uField, uNoise; uniform vec3 uCoat[5]; uniform vec3 uLine;
uniform vec2 uPx; uniform float uDpr, uPaint, uStrip;
float depth(vec2 u){
  float s = u.x*.72 + (1.-u.y)*.28;
  float d = texture(uField, vec2(u.x, 1.-u.y)).r;
  d = max(d, clamp(1.35 - (uPaint*2.7 - s*1.3), 0., 1.35));
  d = max(d, clamp(uStrip*1.9 - (1.-s)*.6, 0., 1.35));
  return d*5.2 + (texture(uNoise, u).r - .52) * 4.4 * smoothstep(0., .16, d);
}
float coat(vec2 u){ return clamp(floor(depth(u)), 0., 5.); }
void main(){
  vec4 m = texture(uMask, uv);
  if (m.r < .004) { o = vec4(0.); return; }
  vec2 px = uPx * uDpr;
  float here = coat(uv);
  float near = coat(uv + vec2(-1.1, 1.3)*px);
  float far = coat(uv + vec2(-3.4, 4.2)*px);
  float shade = (near < here ? .26 : 0.) + (far < here ? .16 : 0.);
  if (here > 4.5) {
    float a = max(m.g * .9, shade * .55);
    vec3 c = mix(vec3(0.), uLine, m.g > .05 ? 1. : 0.);
    o = vec4(c*a, a) * m.r; return;
  }
  vec3 c = uCoat[int(here)];
  c *= 1. + (texture(uNoise, uv).g - .5) * .07;
  c *= 1. - shade;
  if (near > here) c = mix(c, vec3(1.), .2);
  o = vec4(c, 1.) * m.r;
}`;

type Flake = { x: number; y: number; vx: number; vy: number; a: number; va: number; s: number; k: number; c: string; life: number };

function hexToRgb(value: string): [number, number, number] {
  const hex = value.trim().replace("#", "");
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
}

export function createStrata({ canvas, flakes, host, finish, manual, onStripped }: StrataOptions) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const program = (fragment: string) => {
    const p = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const noiseProgram = program(NOISE);
  const paintProgram = program(PAINT);
  if (!noiseProgram || !paintProgram) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = (filter: number) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const maskTexture = texture(gl.LINEAR);
  const noiseTexture = texture(gl.NEAREST);
  const fieldTexture = texture(gl.LINEAR);
  const framebuffer = gl.createFramebuffer();
  const u = Object.fromEntries(
    ["uMask", "uField", "uNoise", "uCoat", "uLine", "uPx", "uDpr", "uPaint", "uStrip"].map((name) => [
      name,
      gl.getUniformLocation(paintProgram, name),
    ]),
  );

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let field = new Float32Array(0);
  let rest = new Float32Array(0);
  let coats: string[] = [];
  let coatData = new Float32Array(COATS * 3);
  let line: [number, number, number] = [0, 0, 0];
  let paint = manual || !calm ? 0 : 1;
  let paintFrom = 0;
  let paintStart = 0;
  let paintTime = 0;
  let strip = 0;
  let lastTouch = 0;
  let last = 0;
  let raf = 0;
  let visible = true;
  let dirty = true;
  let ghost: { t0: number; from: [number, number]; to: [number, number]; x: number; y: number } | null = null;
  const chips: Flake[] = [];
  const flakeContext = flakes.getContext("2d");
  const timers: number[] = [];

  const readColors = () => {
    const style = getComputedStyle(host);
    coats = Array.from({ length: COATS }, (_, i) => style.getPropertyValue(`--coat-${i + 1}`).trim());
    coatData = new Float32Array(coats.flatMap(hexToRgb));
    line = hexToRgb(style.getPropertyValue("--coat-line"));
  };

  /** How worn the wall is when nobody is touching it. */
  const restDepth = (x: number, y: number, stacked: boolean) => {
    if (finish === "clean") return 0;
    const lump = Math.sin(x * 13 + y * 5) * 0.05 + Math.sin(x * 31 - y * 11) * 0.035;
    const reach = stacked ? x * 0.62 + (y - 0.5) * 1.1 : x + (y - 0.5) * 0.2;
    const edge = stacked ? 0.3 : 0.6;
    const main = (reach + lump - edge) / (stacked ? 0.42 : 0.34);
    // A knock near the foot of the C: a slanted scuff, not a round hole.
    const nx = (x - 0.03) * (stacked ? 2.2 : 5);
    const ny = (y - (stacked ? 0.44 : 0.93)) * 2.2;
    const nick = 0.42 - Math.abs(nx * 0.5 + ny) * 2.6 - Math.abs(nx) * 0.75 + lump * 1.5;
    return Math.min(1.2, Math.max(0, main, nick));
  };

  const resize = () => {
    const box = host.getBoundingClientRect();
    if (box.width < 40 || box.height < 40) return;
    if (Math.round(box.width) === width && Math.round(box.height) === height) return;
    width = Math.round(box.width);
    height = Math.round(box.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const flakeBox = flakes.getBoundingClientRect();
    flakes.width = Math.round(flakeBox.width);
    flakes.height = Math.round(flakeBox.height);

    const stacked = width < 720;
    const glyphs = layoutWordmark(stacked ? ["CHIX", ".DEV"] : ["CHIX.DEV"], width, height);
    const art = document.createElement("canvas");
    art.width = canvas.width;
    art.height = canvas.height;
    const c = art.getContext("2d")!;
    c.fillRect(0, 0, art.width, art.height);
    c.scale(dpr, dpr);
    c.globalCompositeOperation = "lighter";
    c.lineJoin = "miter";
    for (const glyph of glyphs) {
      const shape = new Path2D(glyphPath(glyph));
      c.fillStyle = "#f00";
      c.fill(shape, "evenodd");
      c.save();
      c.clip(shape, "evenodd");
      c.strokeStyle = "#0a0";
      c.lineWidth = 1;
      c.stroke(new Path2D(framePath(glyph)));
      c.strokeStyle = "#0f0";
      c.lineWidth = 3;
      c.stroke(shape);
      c.restore();
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, maskTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, art);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, noiseTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, noiseTexture, 0);
    gl.useProgram(noiseProgram);
    gl.uniform2f(gl.getUniformLocation(noiseProgram, "uRes"), canvas.width, canvas.height);
    gl.uniform1f(gl.getUniformLocation(noiseProgram, "uDpr"), dpr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    cols = Math.ceil(width / CELL) + 1;
    rows = Math.ceil(height / CELL) + 1;
    rest = new Float32Array(cols * rows);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) rest[y * cols + x] = restDepth(x / (cols - 1), y / (rows - 1), stacked);
    field = rest.slice();
    report();
    wake();
  };

  const report = () => {
    if (!onStripped || !field.length) return;
    let sum = 0;
    for (const value of field) sum += Math.min(1, value);
    onStripped(sum / field.length);
  };

  const draw = () => {
    gl.useProgram(paintProgram);
    [maskTexture, fieldTexture, noiseTexture].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    });
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, cols, rows, 0, gl.RED, gl.FLOAT, field);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.uMask, 0);
    gl.uniform1i(u.uField, 1);
    gl.uniform1i(u.uNoise, 2);
    gl.uniform3fv(u.uCoat, coatData);
    gl.uniform3fv(u.uLine, line);
    gl.uniform2f(u.uPx, 1 / canvas.width, 1 / canvas.height);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform1f(u.uPaint, paint);
    gl.uniform1f(u.uStrip, strip);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dataset.ready = "true";
  };

  const drawFlakes = (dt: number) => {
    if (!flakeContext) return;
    flakeContext.clearRect(0, 0, flakes.width, flakes.height);
    for (let i = chips.length - 1; i >= 0; i--) {
      const f = chips[i];
      f.vy += 1500 * dt;
      f.vx *= 1 - 1.4 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.a += f.va * dt;
      f.life -= dt;
      if (f.life <= 0 || f.y > flakes.height + 20) {
        chips.splice(i, 1);
        continue;
      }
      flakeContext.save();
      flakeContext.translate(f.x, f.y);
      flakeContext.rotate(f.a);
      flakeContext.scale(1, Math.cos(f.a * 1.7) * 0.6 + 0.4);
      flakeContext.globalAlpha = Math.min(1, f.life * 4);
      flakeContext.fillStyle = f.c;
      flakeContext.beginPath();
      flakeContext.moveTo(-f.s, -f.s * f.k);
      flakeContext.lineTo(f.s * 0.7, -f.s * 0.6);
      flakeContext.lineTo(f.s, f.s * f.k * 0.7);
      flakeContext.lineTo(-f.s * 0.3, f.s * 0.6);
      flakeContext.fill();
      flakeContext.restore();
    }
  };

  const scrape = (x0: number, y0: number, x1: number, y1: number) => {
    const travel = Math.hypot(x1 - x0, y1 - y0);
    if (!cols || travel < 0.5) return;
    const radius = width < 720 ? 27 : 40;
    const force = Math.min(0.62, travel / (radius * 1.5));
    const left = Math.max(0, Math.floor((Math.min(x0, x1) - radius) / CELL));
    const right = Math.min(cols - 1, Math.ceil((Math.max(x0, x1) + radius) / CELL));
    const top = Math.max(0, Math.floor((Math.min(y0, y1) - radius) / CELL));
    const bottom = Math.min(rows - 1, Math.ceil((Math.max(y0, y1) + radius) / CELL));
    const lengthSquared = travel * travel;
    for (let y = top; y <= bottom; y++)
      for (let x = left; x <= right; x++) {
        const px = x * CELL;
        const py = y * CELL;
        const t = Math.max(0, Math.min(1, ((px - x0) * (x1 - x0) + (py - y0) * (y1 - y0)) / lengthSquared));
        const distance = Math.hypot(px - x0 - (x1 - x0) * t, py - y0 - (y1 - y0) * t);
        if (distance > radius) continue;
        const i = y * cols + x;
        field[i] = Math.min(1.25, field[i] + force * Math.min(1, ((radius - distance) / radius) * 2.4));
      }
    const at = Math.round(y1 / CELL) * cols + Math.round(x1 / CELL);
    const layer = Math.floor((field[at] ?? 1) * 5);
    if (!calm && layer < COATS && chips.length < 44 && y1 > 0 && y1 < height) {
      const count = Math.min(3, Math.ceil(travel / 22));
      for (let i = 0; i < count; i++)
        chips.push({
          x: x1 + (Math.random() - 0.5) * radius,
          y: y1 + (Math.random() - 0.5) * radius,
          vx: (x1 - x0) * 5 + (Math.random() - 0.5) * 120,
          vy: (y1 - y0) * 3 - Math.random() * 160,
          a: Math.random() * 6,
          va: (Math.random() - 0.5) * 14,
          s: 3 + Math.random() * 6,
          k: 0.4 + Math.random() * 0.6,
          c: coats[Math.min(COATS - 1, layer)],
          life: 0.7 + Math.random() * 0.5,
        });
    }
    lastTouch = performance.now();
    wake();
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    let busy = false;

    if (paintTime) {
      const t = Math.min(1, (now - paintStart) / paintTime);
      paint = paintFrom + (1 - paintFrom) * (1 - Math.pow(1 - t, 2.2));
      dirty = true;
      if (t >= 1) paintTime = 0;
      else busy = true;
    }
    if (ghost) {
      const t = Math.min(1, (now - ghost.t0) / 620);
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const x = ghost.from[0] + (ghost.to[0] - ghost.from[0]) * e;
      const y = ghost.from[1] + (ghost.to[1] - ghost.from[1]) * e;
      scrape(ghost.x, ghost.y, x, y);
      ghost.x = x;
      ghost.y = y;
      dirty = true;
      busy = true;
      if (t >= 1) ghost = null;
    }
    // Two seconds after the last pass, the wall starts repainting itself.
    let healing = false;
    if (now - lastTouch > 2000) {
      const step = dt * 0.2;
      for (let i = 0; i < field.length; i++) {
        if (field[i] - rest[i] > 0.001) {
          field[i] = Math.max(rest[i], field[i] - step);
          healing = true;
        }
      }
      if (healing) dirty = true;
    } else busy = true;

    if (dirty && cols) {
      draw();
      report();
      dirty = false;
    }
    if (chips.length) {
      drawFlakes(dt);
      busy = true;
      if (!chips.length) flakeContext?.clearRect(0, 0, flakes.width, flakes.height);
    }
    if ((busy || healing) && visible) raf = requestAnimationFrame(frame);
    else last = 0;
  };

  function wake() {
    dirty = true;
    if (!raf && visible) raf = requestAnimationFrame(frame);
  }

  const repaint = (duration: number, from = 0) => {
    if (calm) {
      paint = 1;
      return wake();
    }
    paintFrom = from;
    paint = from;
    paintStart = performance.now();
    paintTime = duration;
    wake();
  };

  readColors();
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  sight.observe(host);
  const theme = new MutationObserver(() => {
    readColors();
    if (manual) wake();
    else repaint(1100, 0.12);
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  if (!manual) repaint(1900);
  if (!manual && !calm && finish === "worn") {
    // One demonstration stroke, so the wall explains itself.
    timers.push(
      window.setTimeout(() => {
        if (performance.now() - lastTouch < 1500 || strip > 0.02) return;
        const stacked = width < 720;
        const from: [number, number] = stacked ? [width * 0.2, height * 0.4] : [width * 0.17, height * 0.86];
        const to: [number, number] = stacked ? [width * 0.72, height * 0.1] : [width * 0.5, height * 0.2];
        ghost = { t0: performance.now(), from, to, x: from[0], y: from[1] };
        wake();
      }, 2100),
    );
  }

  return {
    scrape,
    setPaint(value: number) {
      const next = calm ? 1 : Math.max(0, Math.min(1, value));
      if (Math.abs(next - paint) < 0.002) return;
      paint = next;
      wake();
    },
    setStrip(value: number) {
      const next = calm ? 0 : Math.max(0, Math.min(1, value));
      if (Math.abs(next - strip) < 0.002) return;
      strip = next;
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      sizes.disconnect();
      sight.disconnect();
      theme.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

export type Strata = NonNullable<ReturnType<typeof createStrata>>;
