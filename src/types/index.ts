export type Locale = "en" | "th";

export const ALL_LOCALES: Locale[] = ["en", "th"];

export interface LocalizedText {
  en: string;
  th: string;
}

export type LineId = "sukhumvit" | "silom" | "gold" | "yellow" | "pink";

export type TripField = "from" | "to";

export interface Station {
  code: string;
  name: LocalizedText;
  tokens?: string[];
}

export interface Line {
  id: LineId;
  name: LocalizedText;
  stations: Station[];
}

/** One train ride: board, stay on, get off. */
export interface Leg {
  line: Line;
  board: Station;
  alight: Station;
  /** Last station in the travel direction, as printed on platform signs. */
  towards: Station;
  next: Station;
  stops: number;
}

export type Floor = "upper" | "lower";
