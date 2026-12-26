import type {
  Floor,
  Leg,
  Line,
  LineId,
  LocalizedText,
  Station,
} from "../types";
import rawLines from "./stations.json";

export const LINES = rawLines as Line[];

export const SIAM = "CEN";

const STATIONS = new Map(
  LINES.flatMap((line) => line.stations.map((s) => [s.code, s] as const))
);

export const getStation = (code: string): Station => STATIONS.get(code)!;

export const findLineOf = (code: string): Line =>
  LINES.find((line) => line.stations.some((s) => s.code === code))!;

interface Track {
  line: Line;
  codes: string[];
}

const track = (
  id: LineId,
  include: (code: string) => boolean = () => true
): Track => {
  const line = LINES.find((l) => l.id === id)!;
  return { line, codes: line.stations.map((s) => s.code).filter(include) };
};

const isMuangThongBranch = (code: string) => code.startsWith("MT");

const TRACKS: Track[] = [
  track("sukhumvit"),
  track("silom"),
  track("gold"),
  track("yellow"),
  track("pink", (code) => !isMuangThongBranch(code)),
  track("pink", (code) => code === "PK10" || isMuangThongBranch(code)),
];

/** Connected stations with separate codes. Siam and PK10 share one code. */
const CONNECTIONS = [
  ["N9", "YL01"],
  ["E15", "YL23"],
  ["N17", "PK16"],
  ["S7", "G1"],
];

const isConnected = (a: string, b: string) =>
  a === b || CONNECTIONS.some((pair) => pair.includes(a) && pair.includes(b));

/** N9 and YL01 are 1.8 km apart, joined by one stop on the MRT Blue Line. */
const MRT_STOPS: Record<string, LocalizedText> = {
  N9: { en: "Phahon Yothin", th: "พหลโยธิน" },
  YL01: { en: "Lat Phrao", th: "ลาดพร้าว" },
};

export const getMrtRide = (from: Station, to: Station) => {
  const board = MRT_STOPS[from.code];
  const alight = MRT_STOPS[to.code];
  return board && alight && { board, alight };
};

/** The ride plus its extra change, in stops. Matches the BTS route planner. */
const MRT_COST = 2;

/** Floor by station, then by the terminal the platform's trains head to. */
const FLOORS: Record<string, Record<string, Floor>> = {
  [SIAM]: { N24: "upper", W1: "upper", E23: "lower", S12: "lower" },
};

export const getFloor = (station: Station, towards: Station) =>
  FLOORS[station.code]?.[towards.code];

const ride = ({ line, codes }: Track, from: string, to: string): Leg[] => {
  const start = codes.indexOf(from);
  const end = codes.indexOf(to);
  if (start === end) return [];
  const step = end > start ? 1 : -1;
  return [
    {
      line,
      board: getStation(from),
      alight: getStation(to),
      towards: getStation(codes[step === 1 ? codes.length - 1 : 0]),
      next: getStation(codes[start + step]),
      stops: Math.abs(end - start),
    },
  ];
};

/**
 * Fewest changes first, then fewest stations. Stations alone would send
 * long Sukhumvit trips around the Yellow Line to save a stop or two.
 */
export const findRoute = (from: string, to: string): Leg[] => {
  let best = { changes: Infinity, stops: Infinity, legs: [] as Leg[] };

  const visit = (
    current: Track,
    at: string,
    legs: Leg[],
    seen: Track[],
    mrtCost = 0
  ) => {
    if (current.codes.includes(to)) {
      const all = [...legs, ...ride(current, at, to)];
      const stops = all.reduce((sum, leg) => sum + leg.stops, mrtCost);
      const changes = seen.length;
      if (
        changes < best.changes ||
        (changes === best.changes && stops < best.stops)
      ) {
        best = { changes, stops, legs: all };
      }
      return;
    }

    for (const next of TRACKS) {
      if (next === current || seen.includes(next)) continue;
      for (const exit of current.codes) {
        const entry = next.codes.find((code) => isConnected(exit, code));
        if (!entry) continue;
        const usesMrt = getMrtRide(getStation(exit), getStation(entry));
        visit(
          next,
          entry,
          [...legs, ...ride(current, at, exit)],
          [...seen, current],
          mrtCost + (usesMrt ? MRT_COST : 0)
        );
      }
    }
  };

  TRACKS.filter((t) => t.codes.includes(from)).forEach((t) =>
    visit(t, from, [], [])
  );

  return best.legs;
};

const normalize = (value: string) =>
  value.toLowerCase().replace(/[\s.\-–]/g, "");

export const searchStations = (query: string): Station[] => {
  const q = normalize(query);
  if (!q) return [];

  const rank = ({ code, name, tokens = [] }: Station) => {
    const targets = [code, name.en, name.th, ...tokens].map(normalize);
    if (targets.includes(q)) return 0;
    if (targets.some((t) => t.startsWith(q))) return 1;
    return targets.some((t) => t.includes(q)) ? 2 : 3;
  };

  return [...STATIONS.values()]
    .map((station) => ({ station, score: rank(station) }))
    .filter(({ score }) => score < 3)
    .sort((a, b) => a.score - b.score)
    .map(({ station }) => station);
};
