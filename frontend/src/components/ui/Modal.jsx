import { X } from "lucide-react";
import { cx } from "@/lib/utils";

export default function Modal({ title, children, onClose, width = "max-w-lg" }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/35 dark:bg-black/60 flex items-center justify-center p-4 animate-fade-in"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : "Dialog"}
        className={cx(
          "liquid-glass rounded-[20px] w-full max-h-[90vh] flex flex-col overflow-hidden animate-modal-in text-textPrimary",
          width,
        )}
      >
        <div className="px-5 py-3 min-h-[56px] border-b border-border flex items-center justify-between gap-3 shrink-0">
          <h2 className="text-[17px] leading-[22px] font-semibold tracking-tight text-textPrimary truncate">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-nested hig-transition cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
