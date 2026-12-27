import { useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { UI_TEXT } from "../data/language";
import { useI18n } from "../i18n";

const MOON = "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z";
const SUN =
  "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4";

export function ThemeToggle() {
  const { t } = useI18n();
  // index.html sets the theme before the first paint.
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.theme === "dark"
  );

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const theme = dark ? "light" : "dark";
    const root = document.documentElement;
    const button = event.currentTarget.getBoundingClientRect();
    const x = (button.left + button.width / 2) / window.innerWidth;
    const y = (button.top + button.height / 2) / window.innerHeight;
    root.style.setProperty("--reveal-from", `${x * 100}% ${y * 100}%`);

    const apply = () => {
      root.dataset.theme = theme;
      flushSync(() => setDark(!dark));
      // Otherwise inputs and buttons fade to the new colors after the page.
      for (const animation of document.getAnimations()) {
        if (animation instanceof CSSTransition) animation.finish();
      }
    };
    // Missing in older browsers, which change theme at once.
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();

    try {
      localStorage.setItem("app-theme", theme);
    } catch {
      // Storage is blocked or full, so nothing is saved.
    }
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={t(UI_TEXT.darkMode)}
      aria-pressed={dark}
      onClick={toggle}
    >
      <svg className="line-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d={dark ? SUN : MOON} />
      </svg>
    </button>
  );
}
