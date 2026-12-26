import { FLOOR_TEXT, UI_TEXT } from "../data/language";
import { getFloor, getMrtRide } from "../data/network";
import { useI18n } from "../i18n";
import type { Leg, Station } from "../types";
import { StationCode } from "./StationCode";

interface RouteResultProps {
  from: Station;
  to: Station;
  legs: Leg[];
  isSaved: boolean;
  onToggleSaved: () => void;
}

export function RouteResult({
  from,
  to,
  legs,
  isSaved,
  onToggleSaved,
}: RouteResultProps) {
  const { t } = useI18n();

  return (
    <section className="route" aria-label={t(UI_TEXT.resultLabel)}>
      <button
        type="button"
        className="save-button"
        aria-label={t(UI_TEXT.saveFavorite)}
        aria-pressed={isSaved}
        onClick={onToggleSaved}
      >
        <svg className="line-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z" />
        </svg>
      </button>
      <ol className="route-steps">
        {legs.map((leg, index) => (
          <BoardingStep
            key={leg.board.code}
            leg={leg}
            arrivedBy={legs[index - 1]}
            at={legs[index - 1]?.alight ?? from}
          />
        ))}
        <li className="route-step">
          <StepStation at={legs.at(-1)?.alight ?? from} continueAt={to} />
        </li>
      </ol>
    </section>
  );
}

interface BoardingStepProps {
  leg: Leg;
  at: Station;
  arrivedBy?: Leg;
}

function BoardingStep({ leg, at, arrivedBy }: BoardingStepProps) {
  const { t } = useI18n();
  const floor = getFloor(leg.board, leg.towards);
  const arrivalFloor =
    arrivedBy && getFloor(arrivedBy.alight, arrivedBy.towards);
  const move = !arrivalFloor
    ? "board"
    : arrivalFloor === floor
    ? "stay"
    : "change";

  return (
    <li className="route-step" data-line={leg.line.id}>
      <StepStation at={at} continueAt={leg.board} />
      {floor && (
        <p className="route-floor">
          <FloorIcon
            direction={
              move === "stay" ? "across" : floor === "upper" ? "up" : "down"
            }
          />
          {t(FLOOR_TEXT[floor][move])}
        </p>
      )}
      <div className="platform-sign">
        <span className="platform-sign-label">{t(UI_TEXT.towards)}</span>
        <span className="platform-sign-name">{t(leg.towards.name)}</span>
        <span className="platform-sign-code">{leg.towards.code}</span>
      </div>
      <p className="route-meta">
        {t(UI_TEXT.nextStop)}: {t(leg.next.name)} ({leg.next.code})
      </p>
    </li>
  );
}

function StepStation({ at, continueAt }: { at: Station; continueAt: Station }) {
  const { t } = useI18n();
  const mrt = getMrtRide(at, continueAt);

  return (
    <>
      <h2 className="route-station">
        {t(at.name)} <StationCode station={at} />
      </h2>
      {mrt && at.code !== continueAt.code && (
        <p className="route-mrt">
          {t(UI_TEXT.takeMrt)} {t(mrt.board)} {t(UI_TEXT.to)} {t(mrt.alight)}{" "}
          {t(UI_TEXT.oneStop)}
        </p>
      )}
      {at.code !== continueAt.code && (
        <p className="route-walk">
          {t(UI_TEXT.walkTo)} {t(continueAt.name)}{" "}
          <StationCode station={continueAt} />
        </p>
      )}
    </>
  );
}

const ARROW = {
  up: "M12 19V5m-6 6 6-6 6 6",
  down: "M12 5v14m-6-6 6 6 6-6",
  across: "M5 12h14m-6-6 6 6-6 6",
};

function FloorIcon({ direction }: { direction: keyof typeof ARROW }) {
  return (
    <svg className="floor-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ARROW[direction]} />
    </svg>
  );
}
