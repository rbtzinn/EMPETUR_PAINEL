import { Check } from "lucide-react";

export default function ToggleCard({ ativo, onClick, Icon, label }) {
  return (
    <button type="button" className="access-toggle" aria-pressed={ativo} onClick={onClick}>
      <Icon size={19} aria-hidden="true" />
      <span>{label}</span>
      <span className="access-toggle-indicator" aria-hidden="true">
        {ativo && <Check size={14} strokeWidth={3} />}
      </span>
    </button>
  );
}
