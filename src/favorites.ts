import { useState } from "react";
import { getStation } from "./data/network";
import type { Station } from "./types";

const STORAGE_KEY = "app-favorites";

export interface Favorite {
  from: Station;
  to: Station;
}

/** Only station codes are stored, so names and routes never go stale. */
const load = (): Favorite[] => {
  try {
    const saved: [string, string][] = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]"
    );
    return saved
      .map(([from, to]) => ({ from: getStation(from), to: getStation(to) }))
      .filter(({ from, to }) => from && to);
  } catch {
    return [];
  }
};

export const isSameTrip = (
  a: Favorite,
  b: { from: Station | null; to: Station | null }
) => a.from.code === b.from?.code && a.to.code === b.to?.code;

export function useFavorites() {
  const [favorites, setFavorites] = useState(load);

  const toggleFavorite = (trip: Favorite) => {
    const others = favorites.filter((f) => !isSameTrip(f, trip));
    const next = others.length < favorites.length ? others : [trip, ...others];
    setFavorites(next);
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(next.map(({ from, to }) => [from.code, to.code]))
      );
    } catch {
      // Storage is blocked or full, so nothing is saved.
    }
  };

  return { favorites, toggleFavorite };
}
