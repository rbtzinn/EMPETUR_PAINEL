import { Minus, Plus } from "lucide-react";

export default function ControlRow({
  label,
  increaseLabel,
  decreaseLabel,
  value,
  min,
  max,
  onDecrease,
  onIncrease,
}) {
  return (
    <div className="access-row">
      <span>{label}</span>
      <div className="access-stepper">
        <button
          type="button"
          onClick={onDecrease}
          disabled={value <= min}
          aria-label={`${decreaseLabel}: ${label}`}
        >
          <Minus size={17} aria-hidden="true" />
        </button>
        <output aria-label={label}>{value}%</output>
        <button
          type="button"
          onClick={onIncrease}
          disabled={value >= max}
          aria-label={`${increaseLabel}: ${label}`}
        >
          <Plus size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
