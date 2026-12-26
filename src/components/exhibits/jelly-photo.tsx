import { useEffect, useRef } from "react";
import { play } from "@/lib/sound";

/**
 * The still image on a sheet of springs. Grab anywhere, pull, let go.
 * Runs only while it is moving; without WebGL the plain picture stays.
 */
const COLS = 26;
const ROWS = 18;
const SRC = "/work/melon-jelly-still-700.webp";

const VERTEX = `attribute vec2 p; attribute vec2 t; varying vec2 v; void main(){ v=t; gl_Position=vec4(p.x*2.-1., 1.-p.y*2., 0., 1.); }`;
const FRAGMENT = `precision mediump float; varying vec2 v; uniform sampler2D s; void main(){
  vec2 e = smoothstep(vec2(0.), vec2(.09,.13), v) * smoothstep(vec2(0.), vec2(.09,.13), 1.-v);
  float a = e.x*e.y; gl_FragColor = vec4(texture2D(s, v).rgb*a, a); }`;

export function JellyPhoto() {
  const host = useRef<HTMLDivElement>(null);
  const poke = useRef<() => void>(() => {});

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "p");
    gl.bindAttribLocation(program, 1, "t");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const count = COLS * ROWS;
    const home = new Float32Array(count * 2);
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) home.set([x / (COLS - 1), y / (ROWS - 1)], (y * COLS + x) * 2);
    const at = home.slice();
    const speed = new Float32Array(count * 2);
    const index: number[] = [];
    for (let y = 0; y < ROWS - 1; y++)
      for (let x = 0; x < COLS - 1; x++) {
        const i = y * COLS + x;
        index.push(i, i + 1, i + COLS, i + 1, i + COLS + 1, i + COLS);
      }
    const positions = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, home, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);

    let raf = 0;
    let ready = false;
    let grab: { x: number; y: number; tx: number; ty: number } | null = null;

    const draw = () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, positions);
      gl.bufferData(gl.ARRAY_BUFFER, at, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    };

    const step = () => {
      let energy = 0;
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          const i = y * COLS + x;
          for (let axis = 0; axis < 2; axis++) {
            const k = i * 2 + axis;
            const offset = at[k] - home[k];
            let around = 0;
            let n = 0;
            if (x > 0) { around += at[k - 2] - home[k - 2]; n++; }
            if (x < COLS - 1) { around += at[k + 2] - home[k + 2]; n++; }
            if (y > 0) { around += at[k - COLS * 2] - home[k - COLS * 2]; n++; }
            if (y < ROWS - 1) { around += at[k + COLS * 2] - home[k + COLS * 2]; n++; }
            speed[k] += (around / n - offset) * 0.34 - offset * 0.028;
          }
        }
      if (grab) {
        for (let i = 0; i < count; i++) {
          const pull = Math.exp(-((home[i * 2] - grab.x) ** 2 + (home[i * 2 + 1] - grab.y) ** 2) / 0.022);
          speed[i * 2] += (home[i * 2] + grab.tx - at[i * 2]) * pull * 0.3;
          speed[i * 2 + 1] += (home[i * 2 + 1] + grab.ty - at[i * 2 + 1]) * pull * 0.3;
        }
      }
      for (let k = 0; k < at.length; k++) {
        speed[k] *= grab ? 0.82 : 0.945;
        at[k] += speed[k];
        energy += Math.abs(speed[k]) + Math.abs(at[k] - home[k]) * 0.1;
      }
      return energy;
    };

    const frame = () => {
      raf = 0;
      step();
      const energy = step();
      draw();
      if (grab || energy > 0.02) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (ready && !raf) raf = requestAnimationFrame(frame);
    };

    const image = new Image();
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      ready = true;
      root.append(canvas);
      root.classList.add("is-live");
      resize();
    };
    image.src = SRC;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(root.clientWidth * ratio);
      canvas.height = Math.round(root.clientHeight * ratio);
      if (ready) draw();
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(root);

    const point = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
    };
    const down = (event: PointerEvent) => {
      const [x, y] = point(event);
      grab = { x, y, tx: 0, ty: 0 };
      root.setPointerCapture(event.pointerId);
      wake();
    };
    const move = (event: PointerEvent) => {
      if (!grab) return;
      const [x, y] = point(event);
      const limit = 0.3;
      grab.tx = Math.max(-limit, Math.min(limit, x - grab.x));
      grab.ty = Math.max(-limit, Math.min(limit, y - grab.y));
      wake();
    };
    const up = () => {
      if (grab && Math.hypot(grab.tx, grab.ty) > 0.02) play("boing");
      grab = null;
      wake();
    };
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);
    poke.current = () => {
      play("boing");
      for (let i = 0; i < count; i++) {
        const pull = Math.exp(-((home[i * 2] - 0.55) ** 2 + (home[i * 2 + 1] - 0.4) ** 2) / 0.04);
        speed[i * 2] += pull * 0.03;
        speed[i * 2 + 1] -= pull * 0.045;
      }
      wake();
    };

    return () => {
      image.onload = null;
      cancelAnimationFrame(raf);
      sizes.disconnect();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
      root.classList.remove("is-live");
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div className="jelly-photo">
      <div className="jelly-sheet" ref={host}>
        <img src={SRC} width={700} height={470} alt="A translucent watermelon jelly slice" draggable={false} />
      </div>
      <button type="button" className="btn" onClick={() => poke.current()}>
        Give it a poke
      </button>
    </div>
  );
}
