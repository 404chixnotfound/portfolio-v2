import { Link } from "@tanstack/react-router";
import { Menu, Search, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EMAIL } from "@/lib/content";
import { play, setSound } from "@/lib/sound";
import { useClock } from "@/lib/studio-context";
import { toggleTheme } from "@/lib/theme";
import { Logo } from "@/components/wordmark";

const SECTIONS = [
  ["about", "About"],
  ["work", "Work"],
  ["skills", "Skills"],
  ["contact", "Contact"],
] as const;

export function Nav({
  active,
  menu,
  setMenu,
  openSearch,
  go,
}: {
  active: string;
  menu: boolean;
  setMenu: (open: boolean) => void;
  openSearch: () => void;
  go: (hash: string) => void;
}) {
  const [away, setAway] = useState(false);
  const [sound, setSoundState] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const clock = useClock();

  useEffect(() => {
    setSoundState(document.documentElement.dataset.sound === "on");
  }, []);

  // Leaves on the way down, returns on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setAway(y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (menu && !node.open) node.showModal();
    if (!menu && node.open) node.close();
  }, [menu]);

  const jump = (id: string) => (event: React.MouseEvent) => {
    event.preventDefault();
    go(id);
  };

  return (
    <>
      <header className={away ? "nav is-away" : "nav"}>
        <div className="nav-bar">
          <Link to="/" hash="hero" className="logo" aria-label="Chix.dev, home" onClick={() => setMenu(false)}>
            <Logo />
          </Link>
          <nav aria-label="Primary">
            <ul className="nav-links">
              {SECTIONS.map(([id, label]) => (
                <li key={id}>
                  <a href={`/#${id}`} aria-current={active === id ? "true" : undefined} onClick={jump(id)}>
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/wrap">Wrap ’26</a>
              </li>
            </ul>
          </nav>
          <div className="nav-tools">
            <button className="icon-btn" type="button" aria-label="Search" onClick={openSearch}>
              <Search />
            </button>
            <button
              className="icon-btn"
              type="button"
              aria-pressed={sound}
              aria-label="Interface sound"
              onClick={() => {
                const next = !sound;
                setSound(next);
                setSoundState(next);
                if (next) play("on");
              }}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
            <button
              className="icon-btn"
              type="button"
              aria-label="Toggle color theme"
              onClick={() => {
                toggleTheme();
                play("click");
              }}
            >
              <span className="chip-switch" aria-hidden>
                <i />
                <i />
              </span>
            </button>
            <button
              className="icon-btn menu-btn"
              type="button"
              aria-label="Open menu"
              aria-expanded={menu}
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>

      <dialog ref={dialog} className="menu" aria-label="Menu" onClose={() => setMenu(false)}>
        <div className="menu-top">
          <Logo />
          <button className="icon-btn" type="button" aria-label="Close menu" onClick={() => setMenu(false)}>
            <X />
          </button>
        </div>
        <ul className="menu-links">
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`/#${id}`} onClick={jump(id)}>
                {label}
              </a>
            </li>
          ))}
          <li>
            <a href="/wrap">Wrap ’26</a>
          </li>
        </ul>
        <p className="menu-foot">
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <span>{clock} in Abuja</span>
        </p>
      </dialog>
    </>
  );
}
