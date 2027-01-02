import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getProject } from "@/lib/content";
import { play } from "@/lib/sound";
import { ClockContext, StudioContext, type StudioApi } from "@/lib/studio-context";
import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";
import { SearchDialog } from "@/components/search";

type Toast = { id: number; text: string; jelly?: boolean };
type Wipe = { slug: string; phase: "in" | "out" };

const WIPE_IN = 560;
const WIPE_OUT = 620;

export function Studio({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [active, setActive] = useState("");
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [wipe, setWipe] = useState<Wipe | null>(null);
  const [clock, setClock] = useState("--:--");
  const lock = useRef(false);
  const searchTrigger = useRef<HTMLElement | null>(null);
  const openSearch = useCallback(() => {
    const header = document.querySelector<HTMLElement>('header button[aria-label="Search"]');
    searchTrigger.current = header;
    setSearch(true);
  }, []);
  const restoreSearchFocus = useCallback(() => {
    requestAnimationFrame(() => {
      const trigger = searchTrigger.current;
      (trigger?.isConnected ? trigger : document.querySelector<HTMLElement>('header button[aria-label="Search"]'))?.focus({ preventScroll: true });
    });
  }, []);

  const notify = useCallback((text: string, jelly = false) => {
    const id = Date.now();
    setToast({ id, text, jelly });
    window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 3200);
  }, []);

  const api = useMemo<StudioApi>(
    () => ({
      depart: (slug) => {
        if (lock.current || !getProject(slug)) return;
        lock.current = true;
        setWipe({ slug, phase: "in" });
        play("click");
        window.setTimeout(() => {
          void navigate({ to: "/work/$slug", params: { slug } }).then(() => {
            window.scrollTo({ top: 0, behavior: "instant" });
            setWipe({ slug, phase: "out" });
            window.setTimeout(() => {
              setWipe(null);
              lock.current = false;
            }, WIPE_OUT);
          });
        }, WIPE_IN);
      },
      toast: (text) => notify(text),
      copy: (value, done) => {
        // Older or locked-down browsers have no clipboard: show the text instead.
        const written = navigator.clipboard?.writeText(value) ?? Promise.reject(new Error("no clipboard"));
        void written.then(
          () => notify(done),
          () => notify(value),
        );
      },
      openSearch,
    }),
    [navigate, notify, openSearch],
  );

  const jelly = useCallback(() => {
    document.documentElement.classList.add("jelly");
    play("boing");
    notify("You found the jelly.", true);
    window.setTimeout(() => document.documentElement.classList.remove("jelly"), 2200);
  }, [notify]);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty(
        "--progress",
        String(max > 0 ? Math.min(1, window.scrollY / max) : 0),
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    let io: IntersectionObserver | undefined;
    let raf = 0;
    let tries = 0;
    const attach = () => {
      const nodes = ["hero", "about", "work", "skills", "contact"]
        .map((id) => document.getElementById(id))
        .filter((node): node is HTMLElement => Boolean(node));
      if (!nodes.length) {
        setActive("");
        // The new route may not be in the DOM yet; look again for a few frames.
        if (tries++ < 30) raf = window.requestAnimationFrame(attach);
        return;
      }
      io = new IntersectionObserver(
        (entries) => {
          const hit = entries.find((entry) => entry.isIntersecting);
          if (hit) setActive(hit.target.id);
        },
        { rootMargin: "-45% 0px -54% 0px" },
      );
      nodes.forEach((node) => io?.observe(node));
    };
    attach();
    return () => {
      window.cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    // Route content can mount a frame after `pathname` changes, so watch the
    // DOM and pick up every .reveal as it appears.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px -12% 0px" },
    );
    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll(".reveal:not(.in)").forEach((node) => {
        if (seen.has(node)) return;
        seen.add(node);
        io.observe(node);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Lagos",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(new Date());
    setClock(fmt());
    const id = window.setInterval(() => setClock(fmt()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("locked", menu || search);
  }, [menu, search]);

  useEffect(() => {
    let last = 0;
    let typed = "";
    const onOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || document.documentElement.dataset.sound !== "on") return;
      if (!(event.target as HTMLElement | null)?.closest("a, button")) return;
      const now = performance.now();
      if (now - last < 80) return;
      last = now;
      play("tick");
    };
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (search) setSearch(false);
        else openSearch();
        return;
      }
      if (typing || event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1) return;
      typed = (typed + event.key.toLowerCase()).slice(-5);
      if (typed === "jelly") {
        typed = "";
        jelly();
      }
    };
    window.addEventListener("pointerover", onOver);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("keydown", onKey);
    };
  }, [jelly, search, openSearch]);

  const go = (hash: string) => {
    setSearch(false);
    setMenu(false);
    void navigate({ to: "/", hash }).then(() => {
      document.getElementById(hash)?.scrollIntoView({ block: "start" });
    });
  };

  const wipeProject = wipe ? getProject(wipe.slug) : undefined;

  return (
    <StudioContext.Provider value={api}>
      <ClockContext.Provider value={clock}>
        <div inert={search} style={{ display: "contents" }}>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav active={active} menu={menu} setMenu={setMenu} openSearch={api.openSearch} go={go} />

        <div key={pathname} className="page">
          {children}
        </div>

        <Footer onJelly={jelly} />

        {toast ? (
          <div className="toast" role="status">
            {toast.text}
            {toast.jelly ? (
              <>
                {" "}
                <Link to="/work/$slug" params={{ slug: "melon-jelly" }}>
                  Open it
                </Link>
              </>
            ) : null}
          </div>
        ) : null}

        </div>
        <SearchDialog open={search} onOpenChange={setSearch} go={go} restoreFocus={restoreSearchFocus} />

        {wipe && wipeProject ? (
          <div className={`wipe tone-${wipeProject.tone} is-${wipe.phase}`} aria-hidden>
            <span>{wipeProject.title}</span>
          </div>
        ) : null}
      </ClockContext.Provider>
    </StudioContext.Provider>
  );
}
