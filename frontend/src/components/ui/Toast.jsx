import { Check, X } from "lucide-react";

export default function Toast({ text, onClose }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 liquid-glass rounded-full pl-4 pr-1.5 min-h-[48px] flex items-center gap-3 text-[13px] leading-[18px] font-medium text-textPrimary animate-fade-in max-w-[calc(100vw-2.5rem)]"
    >
      <span className="w-6 h-6 rounded-full bg-accentTint text-accent flex items-center justify-center shrink-0">
        <Check size={14} strokeWidth={2.5} />
      </span>
      <span className="truncate">{text}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="w-11 h-11 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-nested hig-transition cursor-pointer shrink-0"
      >
        <X size={15} />
      </button>
    </div>
  );
}
