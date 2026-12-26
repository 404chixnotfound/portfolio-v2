export const THEME_COLORS = { light: "#F2EEE6", dark: "#151210" } as const;

type Theme = keyof typeof THEME_COLORS;

function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* private mode */
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
}

/** Switch theme behind a roller stroke where the browser can, instantly where it can't. */
export function toggleTheme() {
  const next: Theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !("startViewTransition" in document)) return setTheme(next);
  const root = document.documentElement;
  root.classList.add("repainting");
  const transition = document.startViewTransition(() => setTheme(next));
  void transition.finished.finally(() => root.classList.remove("repainting"));
}
