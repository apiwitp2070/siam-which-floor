import { Drawer } from "@base-ui/react/drawer";
import { useEffect, useRef, useState } from "react";
import { UI_TEXT } from "../data/language";
import { LINES, findLineOf, searchStations } from "../data/network";
import { useI18n } from "../i18n";
import type { LineId, Station, TripField } from "../types";
import { ClearButton } from "./ClearButton";
import { StationCode } from "./StationCode";
import { TripIcon } from "./TripIcon";

const LINE_LETTERS: Record<LineId, string> = {
  sukhumvit: "NE",
  silom: "WS",
  gold: "G",
  yellow: "YL",
  pink: "PK",
};

/** Focusing the search on touch devices would bring up the keyboard unasked. */
const canAutoFocus = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Keeps focus, and so the caret, in the search box when a control is pressed. */
const keepFocus = (event: React.MouseEvent) => event.preventDefault();

interface StationDrawerProps {
  open: boolean;
  /** Changes each time an input asks for a station, to start a fresh picker. */
  session: number;
  field: TripField;
  start: Station | null;
  selected: Station | null;
  onSelect: (station: Station, viaEnter: boolean) => void;
  onClose: () => void;
  getFinalFocus: () => HTMLElement | null;
}

export function StationDrawer({
  open,
  session,
  field,
  start,
  selected,
  onSelect,
  onClose,
  getFinalFocus,
}: StationDrawerProps) {
  const { t } = useI18n();
  const popupRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <Drawer.Root
      open={open}
      modal={false}
      onOpenChange={(nextOpen, details) => {
        if (nextOpen) return;
        // Pressing the other station input switches to it with the drawer open.
        const { event } = details;
        const target =
          event instanceof FocusEvent ? event.relatedTarget : event.target;
        if (target instanceof Element && target.closest(".station-field")) {
          details.cancel();
          return;
        }
        onClose();
      }}
    >
      <Drawer.VirtualKeyboardProvider>
        <Drawer.Portal>
          <Drawer.Viewport className="drawer-viewport">
            <Drawer.Popup
              ref={popupRef}
              className="drawer"
              initialFocus={() =>
                canAutoFocus() ? searchRef.current : popupRef.current
              }
              finalFocus={getFinalFocus}
            >
              <div className="drawer-handle" onMouseDown={keepFocus} />
              <Drawer.Title
                className="drawer-title"
                onMouseDown={keepFocus}
              >
                <TripIcon
                  field={field}
                  startLine={start ? findLineOf(start.code).id : undefined}
                />
                {t(field === "from" ? UI_TEXT.chooseFrom : UI_TEXT.chooseTo)}
              </Drawer.Title>
              <Picker
                session={session}
                field={field}
                searchRef={searchRef}
                selected={selected}
                onSelect={onSelect}
              />
              <Drawer.Close className="visually-hidden">
                {t(UI_TEXT.close)}
              </Drawer.Close>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.VirtualKeyboardProvider>
    </Drawer.Root>
  );
}

interface PickerProps {
  session: number;
  field: TripField;
  searchRef: React.RefObject<HTMLInputElement | null>;
  selected: Station | null;
  onSelect: (station: Station, viaEnter: boolean) => void;
}

function Picker({
  session,
  field,
  searchRef,
  selected,
  onSelect,
}: PickerProps) {
  const { t } = useI18n();
  const selectedLine = selected && findLineOf(selected.code).id;
  const [query, setQuery] = useState("");
  const [lineId, setLineId] = useState<LineId | null>(selectedLine);
  const [currentSession, setCurrentSession] = useState(session);

  // Reset by hand instead of with a key: replacing the focused search box would
  // close the phone keyboard and drop the drawer between the two stations.
  if (session !== currentSession) {
    setCurrentSession(session);
    setQuery("");
    setLineId(selectedLine);
  }

  const listRef = useRef<HTMLUListElement>(null);

  // The drawer only moves focus when it opens, not when the input changes.
  useEffect(() => {
    if (canAutoFocus()) searchRef.current?.focus({ preventScroll: true });
  }, [searchRef, session]);

  const placeholder = t(
    field === "from" ? UI_TEXT.searchFrom : UI_TEXT.searchTo
  );
  const searching = query.trim().length > 0;
  const line = LINES.find((l) => l.id === lineId);
  const stations = searching ? searchStations(query) : line?.stations;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const current = list.querySelector<HTMLElement>("[aria-current]");
    // scrollIntoView would also scroll the page behind the drawer.
    list.scrollTop = current
      ? current.offsetTop - (list.clientHeight - current.offsetHeight) / 2
      : 0;
  }, [lineId, query, session]);

  const showLine = (id: LineId) => {
    setQuery("");
    setLineId(id);
  };

  return (
    <>
      <form
        className="drawer-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          if (searching && stations?.[0]) onSelect(stations[0], true);
        }}
      >
        <input
          ref={searchRef}
          type="text"
          className="drawer-search-input"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label={placeholder}
          placeholder={placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {query && (
          <ClearButton
            label={t(UI_TEXT.clearSearch)}
            onMouseDown={keepFocus}
            onClick={() => setQuery("")}
          />
        )}
      </form>

      <div
        className={stations ? "line-tabs" : "line-grid"}
        role="group"
        aria-label={t(UI_TEXT.linesLabel)}
      >
        {LINES.map(({ id, name }) => (
          <button
            type="button"
            key={id}
            className="line-button"
            data-line={id}
            aria-label={t(name)}
            aria-pressed={!searching && id === lineId}
            onMouseDown={keepFocus}
            onClick={() => showLine(id)}
          >
            <span className="line-circle">{LINE_LETTERS[id]}</span>
            {!stations && <span className="line-name">{t(name)}</span>}
          </button>
        ))}
      </div>

      {stations && stations.length > 0 && (
        <ul className="station-list" ref={listRef}>
          {stations.map((station) => (
            <li key={station.code}>
              <button
                type="button"
                className="station-option"
                aria-current={station.code === selected?.code || undefined}
                onMouseDown={keepFocus}
                onClick={() => onSelect(station, false)}
              >
                <StationCode station={station} />
                {t(station.name)}
                {station.code === selected?.code && (
                  <svg
                    className="check-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
      {stations?.length === 0 && (
        <p className="drawer-empty" role="status">
          {t(UI_TEXT.noResults)}
        </p>
      )}
    </>
  );
}
