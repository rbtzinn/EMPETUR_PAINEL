import { Accessibility } from "lucide-react";

export default function AccessibilityButton({ label, ...eventos }) {
  return (
    <button
      type="button"
      className="access-launcher"
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      aria-controls="accessibility-panel"
      {...eventos}
    >
      <Accessibility size={22} aria-hidden="true" />
    </button>
  );
}
