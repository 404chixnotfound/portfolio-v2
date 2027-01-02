import { useEffect, useRef } from "react";
import { SOCIALS } from "@/lib/content";
import { useStudio } from "@/lib/studio-context";
import type { Strata } from "@/lib/wordmark/strata";
import { Wordmark } from "@/components/wordmark";

/** The hero strips the wordmark down; the footer paints it back as you arrive. */
export function Footer({ onJelly }: { onJelly: () => void }) {
  const { openSearch } = useStudio();
  const strata = useRef<Strata | null>(null);
  const wall = useRef<HTMLDivElement>(null);
  const taps = useRef(0);
  const tapTimer = useRef(0);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const box = wall.current?.getBoundingClientRect();
      if (!box) return;
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      const travel = Math.min(box.height * 1.25, 420);
      strata.current?.setPaint(1 - left / travel);
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(measure);
    };
    const first = window.setTimeout(measure, 120);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.clearTimeout(first);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <footer className="footer ink-room">
      <div className="footer-wall" ref={wall}>
        <Wordmark finish="clean" manual strata={strata} />
      </div>
      <div className="footer-bar">
        <p>© {new Date().getUTCFullYear()} chixnotfound</p>
        <ul>
          {SOCIALS.map((social) => (
            <li key={social.href}>
              <a href={social.href} target="_blank" rel="noreferrer">
                {social.label}
              </a>
            </li>
          ))}
        </ul>
        <p>
          Designed & built with{" "}
          <button
            type="button"
            className="care"
            onClick={() => {
              window.clearTimeout(tapTimer.current);
              tapTimer.current = window.setTimeout(() => {
                taps.current = 0;
              }, 1500);
              taps.current += 1;
              if (taps.current >= 5) {
                taps.current = 0;
                onJelly();
              }
            }}
          >
            care.
          </button>
        </p>
        <button type="button" onClick={openSearch}>
          Search <kbd>⌘K</kbd>
        </button>
      </div>
    </footer>
  );
}
