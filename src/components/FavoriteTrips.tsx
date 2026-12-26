import { UI_TEXT } from "../data/language";
import { findLineOf } from "../data/network";
import { isSameTrip, type Favorite } from "../favorites";
import { useI18n } from "../i18n";
import type { Station } from "../types";

interface FavoriteTripsProps {
  favorites: Favorite[];
  current: { from: Station | null; to: Station | null };
  onSelect: (favorite: Favorite) => void;
  onRemove: (favorite: Favorite) => void;
}

export function FavoriteTrips({
  favorites,
  current,
  onSelect,
  onRemove,
}: FavoriteTripsProps) {
  const { t } = useI18n();

  return (
    <ul className="favorite-list" aria-label={t(UI_TEXT.favorites)}>
      {favorites.map((favorite) => (
        <li
          key={`${favorite.from.code}-${favorite.to.code}`}
          className="favorite-pill"
          data-current={isSameTrip(favorite, current)}
        >
          <button
            type="button"
            className="favorite-select"
            aria-pressed={isSameTrip(favorite, current)}
            onClick={() => onSelect(favorite)}
          >
            <PillStation station={favorite.from} />
            <svg className="line-icon" viewBox="0 0 24 24" role="img">
              <title>{t(UI_TEXT.to)}</title>
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
            <PillStation station={favorite.to} />
          </button>
          <button
            type="button"
            className="favorite-remove"
            aria-label={`${t(UI_TEXT.removeFavorite)} ${t(favorite.from.name)} ${t(
              UI_TEXT.to
            )} ${t(favorite.to.name)}`}
            onClick={() => onRemove(favorite)}
          >
            <svg className="line-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m7 7 10 10m0-10L7 17" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  );
}

function PillStation({ station }: { station: Station }) {
  const { t } = useI18n();

  return (
    <span className="pill-station" data-line={findLineOf(station.code).id}>
      {t(station.name)}
    </span>
  );
}
