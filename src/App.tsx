import { useEffect, useRef, useState } from "react";
import {
  ALL_LOCALES,
  type Locale,
  type Station,
  type TripField,
} from "./types";
import { useI18n } from "./i18n";
import "./App.css";
import { UI_TEXT } from "./data/language";
import { SIAM, findRoute, getStation } from "./data/network";
import { isSameTrip, useFavorites } from "./favorites";
import { ClearButton } from "./components/ClearButton";
import { FavoriteTrips } from "./components/FavoriteTrips";
import { RouteResult } from "./components/RouteResult";
import { Spaceship } from "./components/Spaceship";
import { StationCode } from "./components/StationCode";
import { StationDrawer } from "./components/StationDrawer";
import { ThemeToggle } from "./components/ThemeToggle";

const LOCALE_LABEL: Record<Locale, string> = {
  en: "EN",
  th: "ไทย",
};

const AUTHOR_SITE = "https://apiwit.me";

type Trip = Record<TripField, Station | null>;

const FIELDS: TripField[] = ["from", "to"];

const FIELD_LABEL = {
  from: UI_TEXT.fromLabel,
  to: UI_TEXT.toLabel,
};

const PLACEHOLDER = {
  from: UI_TEXT.chooseFrom,
  to: UI_TEXT.chooseTo,
};

const CLEAR_LABEL = {
  from: UI_TEXT.clearFrom,
  to: UI_TEXT.clearTo,
};

const VIEW_KEY = "app-view";

/** Easter egg: after this many switches, the title changes in random ways. */
const SWITCHES_BEFORE_SURPRISE = 10;
const TITLE_EFFECTS = ["flip", "whirl", "train", "drop", "jelly", "lift"];
const SPACESHIP_CHANCE = 0.05;
/** When App.css has the screen fully white, which hides the change of view. */
const WHITEOUT_MS = 5500;

/** Starts just after the laser fires, then shakes harder until the whiteout. */
const shakeScreen = (parts: Iterable<Element>) => {
  const steps = 100;
  const frames = Array.from({ length: steps + 1 }, (_, i) => {
    const strength = Math.max(0, i / steps - 0.64) ** 1.5 * 80;
    const offset = () => (Math.random() * 2 - 1) * strength;
    return { transform: `translate(${offset()}px, ${offset()}px)` };
  });
  for (const part of parts) part.animate(frames, WHITEOUT_MS);
};

const loadAtSiam = () => {
  try {
    return localStorage.getItem(VIEW_KEY) !== "anywhere";
  } catch {
    return true;
  }
};

function App() {
  const { locale, toggleLocale, t } = useI18n();
  /** Hides the origin input and keeps the trip starting at Siam. */
  const [atSiam, setAtSiam] = useState(loadAtSiam);
  const [titleEffect, setTitleEffect] = useState("flip");
  const switchCount = useRef(0);
  const spaceshipSeen = useRef(false);
  const [underAttack, setUnderAttack] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const [trip, setTrip] = useState<Trip>({
    from: atSiam ? getStation(SIAM) : null,
    to: null,
  });
  /** What the origin input keeps showing while it slides away. */
  const [hiddenFrom, setHiddenFrom] = useState<Station | null>(null);
  const [field, setField] = useState<TripField>("to");
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  const { favorites, toggleFavorite } = useFavorites();
  const complete =
    trip.from && trip.to ? { from: trip.from, to: trip.to } : null;
  const isSaved = favorites.some((favorite) => isSameTrip(favorite, trip));
  const fieldsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_KEY, atSiam ? "siam" : "anywhere");
    } catch {
      // Storage is blocked or full, so nothing is saved.
    }
  }, [atSiam]);

  const switchView = () => {
    setAtSiam(!atSiam);
    switchCount.current += 1;
    if (switchCount.current <= SWITCHES_BEFORE_SURPRISE) return;

    // A CSS animation only restarts when its name changes, so never repeat.
    const others = TITLE_EFFECTS.filter((effect) => effect !== titleEffect);
    setTitleEffect(others[Math.floor(Math.random() * others.length)]);
  };

  const updateTrip = (next: Trip) => {
    setTrip(next);
    if (atSiam && next.from?.code !== SIAM) switchView();
  };

  const openField = (next: TripField) => {
    setField(next);
    setSession((n) => n + 1);
    setOpen(true);
    // After a long result the inputs can be scrolled up out of view.
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getFinalFocus = () =>
    fieldsRef.current!.querySelector<HTMLElement>(`[data-field="${field}"]`);

  const clearField = (name: TripField) => updateTrip({ ...trip, [name]: null });

  const swap = () => updateTrip({ from: trip.to, to: trip.from });

  const changeOrigin = () => {
    setHiddenFrom(trip.from);
    setTrip(
      atSiam
        ? { ...trip, from: null }
        : {
            from: getStation(SIAM),
            to: trip.to?.code === SIAM ? null : trip.to,
          }
    );
  };

  const launchSpaceship = () => {
    const root = rootRef.current!;
    const title = root.querySelector(".hero-title")!.getBoundingClientRect();
    const titleY = title.top + window.scrollY + title.height / 2;
    root.style.setProperty("--launch", `${window.innerHeight - titleY}px`);
    window.scrollTo({ top: 0, behavior: "smooth" });
    shakeScreen(root.children);

    spaceshipSeen.current = true;
    setTitleEffect("spaceship");
    setUnderAttack(true);
    setOpen(false);
    setTimeout(() => {
      setUnderAttack(false);
      setAtSiam(!atSiam);
      changeOrigin();
    }, WHITEOUT_MS);
  };

  const toggleAtSiam = () => {
    if (
      switchCount.current >= SWITCHES_BEFORE_SURPRISE &&
      !spaceshipSeen.current &&
      Math.random() < SPACESHIP_CHANCE &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      launchSpaceship();
      return;
    }
    switchView();
    changeOrigin();
  };

  const selectStation = (station: Station) => {
    const other: TripField = field === "from" ? "to" : "from";
    const next: Trip = { ...trip, [field]: station };
    // Choosing the other input's station swaps the two.
    if (trip[other]?.code === station.code) next[other] = trip[field];
    updateTrip(next);

    const empty = FIELDS.find((f) => !next[f]);
    if (empty) {
      setField(empty);
      setSession((n) => n + 1);
      return;
    }

    setOpen(false);
  };

  return (
    <div className="app-root" ref={rootRef} inert={underAttack}>
      <header className="app-header">
        <ThemeToggle />
        <div
          className="language-toggle"
          role="group"
          aria-label={t(UI_TEXT.languageToggle)}
          onClick={() => toggleLocale(locale)}
        >
          {ALL_LOCALES.map((option) => (
            <button
              type="button"
              key={option}
              className={`language-button${
                locale === option ? " is-active" : ""
              }`}
              aria-pressed={locale === option}
            >
              {LOCALE_LABEL[option]}
            </button>
          ))}
        </div>
      </header>

      <main className="main-wrapper" data-at-siam={atSiam}>
        <div className="hero-title-wrapper">
          <h1 className="hero-title">
            <button
              type="button"
              className="title-button"
              data-effect={titleEffect}
              onClick={toggleAtSiam}
            >
              <span className="title-flip" data-flipped={!atSiam}>
                <span aria-hidden={!atSiam}>{t(UI_TEXT.title)}</span>
                <span aria-hidden={atSiam}>{t(UI_TEXT.titleAnywhere)}</span>
              </span>
            </button>
            {titleEffect === "spaceship" && <Spaceship />}
          </h1>
          <p className="hero-subtitle">{t(UI_TEXT.subtitle)}</p>
        </div>

        <div className="trip-form" ref={fieldsRef}>
          <div className="trip-fields">
            {FIELDS.map((name) => {
              const station =
                name === "from" && atSiam ? hiddenFrom : trip[name];
              return (
                <div
                  key={name}
                  className={`trip-field is-${name}`}
                  inert={name === "from" && atSiam}
                >
                  <div className="trip-field-content">
                    <span className="field-label" id={`${name}-label`}>
                      {t(FIELD_LABEL[name])}
                    </span>
                    {name === "to" && (
                      <button
                        type="button"
                        className="swap-button"
                        inert={atSiam}
                        aria-label={t(UI_TEXT.swap)}
                        onClick={swap}
                      >
                        <svg
                          className="line-icon"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4" />
                        </svg>
                      </button>
                    )}
                    <div className="station-field-wrapper">
                      <button
                        type="button"
                        id={`${name}-field`}
                        className={`station-field${
                          open && field === name ? " is-active" : ""
                        }`}
                        data-field={name}
                        aria-labelledby={`${name}-label ${name}-field`}
                        aria-haspopup="dialog"
                        aria-expanded={open && field === name}
                        onClick={() => openField(name)}
                      >
                        {station ? (
                          <>
                            {t(station.name)} <StationCode station={station} />
                          </>
                        ) : (
                          <span className="field-placeholder">
                            {t(PLACEHOLDER[name])}
                          </span>
                        )}
                      </button>
                      {station && (
                        <ClearButton
                          label={t(CLEAR_LABEL[name])}
                          onClick={() => clearField(name)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            className="mode-button"
            onClick={toggleAtSiam}
          >
            {t(atSiam ? UI_TEXT.notAtSiam : UI_TEXT.atSiam)}
          </button>
          {favorites.length > 0 && (
            <FavoriteTrips
              favorites={favorites}
              current={trip}
              onSelect={updateTrip}
              onRemove={toggleFavorite}
            />
          )}
        </div>

        <div className="result-area" aria-live="polite">
          {complete && (
            <RouteResult
              {...complete}
              legs={findRoute(complete.from.code, complete.to.code)}
              isSaved={isSaved}
              onToggleSaved={() => toggleFavorite(complete)}
            />
          )}
        </div>
      </main>

      <footer className="app-footer">
        <a href={AUTHOR_SITE} target="_blank" rel="noopener noreferrer">
          {t(UI_TEXT.siteAuthor)}
        </a>
      </footer>

      {titleEffect === "spaceship" && <div className="whiteout" />}

      <StationDrawer
        open={open}
        session={session}
        field={field}
        start={trip.from}
        selected={trip[field]}
        onSelect={selectStation}
        onClose={() => setOpen(false)}
        getFinalFocus={getFinalFocus}
      />
    </div>
  );
}

export default App;
