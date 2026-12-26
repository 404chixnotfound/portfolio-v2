import { Link } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { Wordmark } from "@/components/wordmark";
import { play } from "@/lib/sound";
import { useClock, useStudio } from "@/lib/studio-context";
import { useMagnetic } from "@/lib/use-magnetic";
import type { Strata } from "@/lib/wordmark/strata";

export function Hero() {
  const clock = useClock();
  const { toast } = useStudio();
  const strata = useRef<Strata | null>(null);
  const section = useRef<HTMLElement>(null);
  const readout = useRef<HTMLElement>(null);
  const bare = useRef(false);
  const cta = useMagnetic<HTMLAnchorElement>();

  // Leaving the hero strips the wall; the footer paints it back.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        const height = section.current?.offsetHeight ?? 1;
        strata.current?.setStrip((window.scrollY - 40) / (height * 0.72));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const onStripped = useCallback(
    (ratio: number) => {
      const percent = Math.round(ratio * 100);
      if (readout.current) readout.current.textContent = `${percent}%`;
      if (percent >= 92 && !bare.current) {
        bare.current = true;
        play("on");
        toast("Down to the framing. Now watch it rebuild.");
      }
      if (percent < 60) bare.current = false;
    },
    [toast],
  );

  return (
    <section className="hero" id="hero" ref={section}>
      <h1 className="sr-only">Chix.dev</h1>
      <Wordmark finish="worn" strata={strata} onStripped={onStripped} />
      <p className="hero-hint" aria-hidden>
        <span className="for-mouse">Move across the letters to strip the paint</span>
        <span className="for-touch">Drag across the letters to strip the paint</span>
        <span>
          <b ref={readout}>0%</b> stripped
        </span>
      </p>
      <div className="hero-copy">
        <p className="hero-line">
          I take familiar software, strip it down and <em>rebuild</em> it. Web platforms, games and <span className="nowrap">on-chain</span> apps.
        </p>
        <div className="hero-side">
          <div className="hero-actions">
            <Link to="/" hash="work" className="btn solid" ref={cta}>
              See the work <ArrowDown aria-hidden />
            </Link>
            <Link to="/" hash="contact" className="btn">
              Get in touch
            </Link>
          </div>
          <ul className="hero-meta">
            <li>Abuja, Nigeria</li>
            <li>
              <time>{clock}</time> local time
            </li>
            <li>
              <i className="open-dot" aria-hidden />
              Open to work
            </li>
          </ul>
        </div>
      </div>
      <a className="scroll-cue" href="#about">
        Scroll
      </a>
    </section>
  );
}
