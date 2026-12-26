interface ClearButtonProps {
  label: string;
  onClick: () => void;
  onMouseDown?: React.MouseEventHandler;
}

export function ClearButton({ label, ...handlers }: ClearButtonProps) {
  return (
    <button
      type="button"
      className="clear-button"
      aria-label={label}
      {...handlers}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="12" />
        <path d="m8.25 8.25 7.5 7.5m0-7.5-7.5 7.5" />
      </svg>
    </button>
  );
}
