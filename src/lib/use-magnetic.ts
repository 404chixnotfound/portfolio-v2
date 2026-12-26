import { useEffect, useRef } from "react";

/** Pulls a primary control a few pixels toward a nearby mouse. */
export function useMagnetic<T extends HTMLElement>(strength = 0.22) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const move = (event: PointerEvent) => {
      const box = node.getBoundingClientRect();
      node.style.translate = `${(event.clientX - box.left - box.width / 2) * strength}px ${(event.clientY - box.top - box.height / 2) * strength}px`;
    };
    const leave = () => {
      node.style.translate = "";
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return ref;
}
