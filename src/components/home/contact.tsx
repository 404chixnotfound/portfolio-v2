import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { useState } from "react";
import { EMAIL, SOCIALS } from "@/lib/content";
import { useClock, useStudio } from "@/lib/studio-context";
import { useMagnetic } from "@/lib/use-magnetic";

export function Contact() {
  const { copy } = useStudio();
  const clock = useClock();
  const [copied, setCopied] = useState(false);
  const cta = useMagnetic<HTMLButtonElement>(0.16);
  return (
    <section className="contact ink-room" id="contact">
      <h2 className="contact-title reveal">
        <span>Let’s</span> <em>work</em> <span>together</span>
      </h2>
      <div className="contact-grid">
        <div className="contact-mail">
          <a className="addr" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <div className="contact-actions">
            <button
              ref={cta}
              className="btn solid"
              type="button"
              onClick={() => {
                copy(EMAIL, "Email copied");
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2400);
              }}
            >
              Copy address {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            </button>
            <a className="btn" href={`mailto:${EMAIL}`}>
              Open mail <Mail aria-hidden />
            </a>
          </div>
          <p className="contact-sub">
            Open to part-time roles, freelance contracts, and interesting collaborations. It’s <time>{clock}</time> in
            Abuja.
          </p>
        </div>
        <ul className="socials">
          {SOCIALS.map((social) => (
            <li key={social.href}>
              <a href={social.href} target="_blank" rel="noreferrer">
                {social.label}
                <ArrowUpRight aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
