/** Shoots the old title down and writes the new one. Timed in App.css. */
export function Spaceship() {
  return (
    <span className="spaceship" aria-hidden="true">
      <span className="spaceship-body">
        <span className="spaceship-charge" />
        <span className="spaceship-beam" />
        <svg viewBox="0 0 80 84">
          <path d="M35 6Q40 1 45 6C54 18 67 50 73 70Q75 79 67 77C56 74 51 66 40 66S24 74 13 77Q5 79 7 70C13 50 26 18 35 6Z" />
        </svg>
      </span>
    </span>
  );
}
