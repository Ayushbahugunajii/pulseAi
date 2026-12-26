import { useState } from "react";
import { cx } from "@/lib/utils";

export default function Toggle({
  label,
  detail,
  checked,
  onChange,
  defaultChecked = true,
}) {
  const [internalOn, setInternalOn] = useState(defaultChecked);
  const isControlled = typeof checked === "boolean";
  const on = isControlled ? checked : internalOn;

  const handleToggle = () => {
    const next = !on;
    if (!isControlled) setInternalOn(next);
    if (onChange) onChange(next);
  };

  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b last:border-0 border-border">
      <div className="min-w-0">
        <div className="text-[15px] leading-[20px] font-semibold text-textPrimary">
          {label}
        </div>
        {detail && (
          <div className="text-[13px] leading-[18px] text-textSecondary mt-0.5">
            {detail}
          </div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label || "Toggle"}
        onClick={handleToggle}
        className="min-w-[52px] min-h-[44px] flex items-center justify-end cursor-pointer shrink-0"
      >
        <span
          className={cx(
            "w-[50px] h-[30px] rounded-full p-[3px] hig-transition flex items-center",
            on ? "bg-success" : "bg-nested",
          )}
        >
          <span
            className={cx(
              "block w-6 h-6 bg-white rounded-full shadow-soft hig-transition",
              on ? "translate-x-5" : "translate-x-0",
            )}
          />
        </span>
      </button>
    </div>
  );
}
