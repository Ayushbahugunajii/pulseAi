import { CalendarDays, ChevronRight } from "lucide-react";

export default function DateCard({ onClick }) {
  const now = new Date();
  const monthShort = now
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  const dayNumber = now.getDate();
  const weekday = now.toLocaleDateString("en-US", { weekday: "long" });
  const fullDate = now.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left bg-panel rounded-[14px] border border-border p-4 sm:p-5 shadow-soft hover:shadow-medium hover:border-textSecondary/40 hig-transition group cursor-pointer flex items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4 min-w-0">
        {/* Mini Apple Calendar Leaf */}
        <div
          className="w-14 h-14 rounded-[12px] border border-border bg-panelAlt overflow-hidden flex flex-col shrink-0 shadow-soft"
          aria-hidden="true"
        >
          <div className="bg-black text-white text-[10px] leading-[14px] font-bold uppercase tracking-[0.08em] text-center py-0.5">
            {monthShort}
          </div>
          <div className="flex-1 flex items-center justify-center text-[22px] leading-none font-bold tracking-tight text-textPrimary">
            {dayNumber}
          </div>
        </div>

        <div className="min-w-0">
          <div className="text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-textSecondary">
            Today
          </div>
          <div className="text-[20px] sm:text-[22px] leading-[26px] font-bold tracking-[-0.015em] text-textPrimary truncate mt-0.5">
            {weekday}, {fullDate}
          </div>
          <div className="text-[13px] leading-[18px] text-textSecondary mt-0.5 truncate">
            Open monthly calendar & weekly timetable
          </div>
        </div>
      </div>

      <span className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-btnBg text-btnFg text-[13px] leading-[18px] font-semibold shrink-0 group-hover:opacity-90 hig-transition">
        <CalendarDays size={15} />
        <span className="hidden sm:inline">Calendar</span>
        <ChevronRight size={15} />
      </span>
    </button>
  );
}
