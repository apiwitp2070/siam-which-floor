import { useRef, useState } from "react";
import {
  ALL_LOCALES,
  type Leg,
  type Locale,
  type Station,
  type TripField,
} from "./types";
import { useI18n } from "./i18n";
import "./App.css";
import { UI_TEXT } from "./data/language";
import { SIAM, findRoute, getStation } from "./data/network";
import { isSameTrip, useFavorites, type Favorite } from "./favorites";
import { ClearButton } from "./components/ClearButton";
import { FavoriteTrips } from "./components/FavoriteTrips";
import { RouteResult } from "./components/RouteResult";
import { StationCode } from "./components/StationCode";
import { StationDrawer } from "./components/StationDrawer";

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

function App() {
  const { locale, toggleLocale, t } = useI18n();
  const [trip, setTrip] = useState<Trip>({ from: getStation(SIAM), to: null });
  const [field, setField] = useState<TripField>("to");
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  const [result, setResult] = useState<{
    from: Station;
    to: Station;
    legs: Leg[];
  } | null>(null);
  const { favorites, toggleFavorite } = useFavorites();
  const isSaved = favorites.some((favorite) => isSameTrip(favorite, trip));
  const fieldsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLButtonElement>(null);

  const openField = (next: TripField) => {
    setField(next);
    setSession((n) => n + 1);
    setOpen(true);
    // After a long result the inputs can be scrolled up out of view.
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getFinalFocus = () =>
    trip.from && trip.to
      ? searchRef.current
      : fieldsRef.current!.querySelector<HTMLElement>(`[data-field="${field}"]`);

  const search = ({ from, to }: Trip) => {
    if (from && to) {
      setResult({ from, to, legs: findRoute(from.code, to.code) });
    }
  };

  const clearField = (name: TripField) => {
    setTrip({ ...trip, [name]: null });
    setResult(null);
  };

  const swap = () => {
    const next = { from: trip.to, to: trip.from };
    setTrip(next);
    if (result) search(next);
  };

  const saveTrip = ({ from, to }: Trip) => {
    if (from && to) toggleFavorite({ from, to });
  };

  const openFavorite = (favorite: Favorite) => {
    setTrip(favorite);
    search(favorite);
  };

  const selectStation = (station: Station, viaEnter: boolean) => {
    const other: TripField = field === "from" ? "to" : "from";
    const next: Trip = { ...trip, [field]: station };
    // Choosing the other input's station swaps them instead of being refused.
    if (trip[other]?.code === station.code) next[other] = trip[field];
    setTrip(next);

    const empty = FIELDS.find((f) => !next[f]);
    if (empty) {
      setField(empty);
      setSession((n) => n + 1);
      return;
    }

    setOpen(false);
    if (viaEnter) search(next);
  };

  return (
    <div className="app-root">
      <header className="app-header">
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

      <main className="main-wrapper">
        <div className="hero-title-wrapper">
          <h1 className="hero-title">{t(UI_TEXT.title)}</h1>
          <p className="hero-subtitle">{t(UI_TEXT.subtitle)}</p>
        </div>

        <div className="trip-form" ref={fieldsRef}>
          {FIELDS.map((name) => {
            const station = trip[name];
            return (
              <div key={name} className="trip-field">
                <span className="field-label" id={`${name}-label`}>
                  {t(FIELD_LABEL[name])}
                </span>
                {name === "to" && (
                  <button
                    type="button"
                    className="swap-button"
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
            );
          })}
          <div className="trip-actions">
            <button
              type="button"
              ref={searchRef}
              className="search-button"
              aria-disabled={!trip.from || !trip.to}
              onClick={() => search(trip)}
            >
              {t(UI_TEXT.search)}
            </button>
            <button
              type="button"
              className="save-button"
              aria-label={t(UI_TEXT.saveFavorite)}
              aria-pressed={isSaved}
              aria-disabled={!trip.from || !trip.to}
              onClick={() => saveTrip(trip)}
            >
              <svg className="line-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z" />
              </svg>
            </button>
          </div>
          {favorites.length > 0 && (
            <FavoriteTrips
              favorites={favorites}
              current={trip}
              onSelect={openFavorite}
            />
          )}
        </div>

        <div className="result-area" aria-live="polite">
          {result && <RouteResult {...result} />}
        </div>
      </main>

      <footer className="app-footer">
        <a href={AUTHOR_SITE} target="_blank" rel="noopener noreferrer">
          {t(UI_TEXT.siteAuthor)}
        </a>
      </footer>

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
