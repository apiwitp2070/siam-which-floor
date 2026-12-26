import { UI_TEXT } from "../data/language";
import { findLineOf } from "../data/network";
import { isSameTrip, type Favorite } from "../favorites";
import { useI18n } from "../i18n";
import type { Station } from "../types";

interface FavoriteTripsProps {
  favorites: Favorite[];
  current: { from: Station | null; to: Station | null };
  onSelect: (favorite: Favorite) => void;
}

export function FavoriteTrips({
  favorites,
  current,
  onSelect,
}: FavoriteTripsProps) {
  const { t } = useI18n();

  return (
    <ul className="favorite-list" aria-label={t(UI_TEXT.favorites)}>
      {favorites.map((favorite) => (
        <li key={`${favorite.from.code}-${favorite.to.code}`}>
          <button
            type="button"
            className="favorite-pill"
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
