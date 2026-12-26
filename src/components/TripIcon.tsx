import type { LineId, TripField } from "../types";

interface TripIconProps {
  /** The end being chosen. The other end is faded. */
  field: TripField;
  /** Line of the chosen start, shown once the destination is being picked. */
  startLine?: LineId;
}

export function TripIcon({ field, startLine }: TripIconProps) {
  return (
    <svg
      className="trip-icon"
      viewBox="0 0 50 16"
      data-field={field}
      data-line={field === "to" ? startLine : undefined}
      aria-hidden="true"
    >
      <g className="trip-icon-start">
        <circle cx="8" cy="8" r="6.5" />
        <path d="M14.5 8H34" />
      </g>
      <circle className="trip-icon-end" cx="42" cy="8" r="6.5" />
    </svg>
  );
}
