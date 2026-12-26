import { findLineOf } from "../data/network";
import type { Station } from "../types";

export function StationCode({ station }: { station: Station }) {
  return (
    <span className="station-code" data-line={findLineOf(station.code).id}>
      {station.code}
    </span>
  );
}
