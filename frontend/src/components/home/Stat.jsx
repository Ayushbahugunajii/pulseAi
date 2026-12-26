import { Activity } from "lucide-react";
import { cx } from "@/lib/utils";

export default function Stat({ label, value, detail, danger }) {
  return (
    <div className="bg-panel rounded-[14px] border border-border p-4 shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] leading-[16px] font-semibold uppercase tracking-wide text-textSecondary">
          {label}
        </span>
        <Activity
          size={16}
          className={danger ? "text-danger" : "text-accent"}
        />
      </div>
      <div className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-textPrimary mt-2">
        {value}
      </div>
      <div
        className={cx(
          "text-[13px] leading-[18px] mt-1",
          danger ? "text-danger font-medium" : "text-textSecondary",
        )}
      >
        {detail}
      </div>
    </div>
  );
}
