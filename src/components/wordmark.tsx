import { useEffect, useRef, type RefObject } from "react";
import { framePath, glyphPath, layoutWordmark } from "@/lib/wordmark/geometry";
import { createStrata, type Strata } from "@/lib/wordmark/strata";

/** First paint, before the canvas is ready: the wall as bare framing. */
function Framing({ rows, width, height, className }: { rows: string[]; width: number; height: number; className: string }) {
  const glyphs = layoutWordmark(rows, width, height);
  return (
    <svg className={`framing ${className}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden>
      {glyphs.map((glyph) => (
        <g key={glyph.x + glyph.row * 1e4}>
          <path className="framing-fill" d={glyphPath(glyph)} fillRule="evenodd" />
          <path className="framing-line" d={framePath(glyph)} />
        </g>
      ))}
    </svg>
  );
}

export function Wordmark({
  finish,
  manual = false,
  interactive = true,
  strata,
  onStripped,
}: {
  finish: "worn" | "clean";
  manual?: boolean;
  interactive?: boolean;
  strata?: RefObject<Strata | null>;
  onStripped?: (ratio: number) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const blade = useRef<HTMLSpanElement>(null);
  const report = useRef(onStripped);

  useEffect(() => {
    report.current = onStripped;
  }, [onStripped]);

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    // The canvases are created here so a remount always gets a fresh context.
    const canvas = document.createElement("canvas");
    const flakes = document.createElement("canvas");
    canvas.className = "wall";
    flakes.className = "flakes";
    canvas.setAttribute("aria-hidden", "true");
    flakes.setAttribute("aria-hidden", "true");
    root.append(canvas, flakes);
    const wall = createStrata({ canvas, flakes, host: root, finish, manual, onStripped: (r) => report.current?.(r) });
    if (!wall) {
      canvas.remove();
      flakes.remove();
      root.classList.add("is-flat");
      return () => root.classList.remove("is-flat");
    }
    root.classList.add("is-painted");
    if (strata) strata.current = wall;

    let from: [number, number] | null = null;
    let angle = 0;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      if (from) {
        const dx = x - from[0];
        const dy = y - from[1];
        if (Math.hypot(dx, dy) < 160) wall.scrape(from[0], from[1], x, y);
        if (Math.hypot(dx, dy) > 3) {
          const aim = Math.atan2(dy, dx);
          angle += Math.atan2(Math.sin(aim - angle), Math.cos(aim - angle)) * 0.35;
        }
      }
      from = [x, y];
      if (blade.current && event.pointerType === "mouse") {
        blade.current.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
        blade.current.dataset.on = "true";
      }
    };
    const leave = () => {
      from = null;
      if (blade.current) delete blade.current.dataset.on;
    };
    if (interactive && !calm) {
      root.addEventListener("pointermove", move);
      root.addEventListener("pointerleave", leave);
      root.addEventListener("pointercancel", leave);
    }
    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointercancel", leave);
      wall.destroy();
      canvas.remove();
      flakes.remove();
      root.classList.remove("is-painted");
      if (strata) strata.current = null;
    };
  }, [finish, manual, interactive, strata]);

  return (
    <div ref={host} className={`wordmark ${interactive ? "is-live" : ""}`} aria-hidden>
      <Framing rows={["CHIX.DEV"]} width={1392} height={470} className="framing-line-up" />
      <Framing rows={["CHIX", ".DEV"]} width={350} height={372} className="framing-stacked" />
      {interactive ? <span ref={blade} className="blade" /> : null}
    </div>
  );
}

/** The small, static version used in the navigation. */
export function Logo() {
  const glyphs = layoutWordmark(["CHIX."], 68, 24);
  return (
    <svg className="logo-mark" viewBox="0 0 68 24" aria-hidden>
      {glyphs.map((glyph) => (
        <path key={glyph.x} d={glyphPath(glyph)} fillRule="evenodd" className={glyph.ch === "." ? "dot" : undefined} />
      ))}
    </svg>
  );
}
