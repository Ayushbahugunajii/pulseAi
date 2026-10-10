import { useEffect, useMemo, useRef, useState } from "react";
import { Check, CalendarClock } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { cx } from "@/lib/utils";

const DAY_MS = 86400000;
const LABEL_W = 176; // width of the sticky list-name column
const BAR_H = 34;
const ROW_H = 46;
const LANE_PAD = 12;
const MIN_LANE_H = 60;
const INSIDE_MIN = 120; // bars narrower than this show their title beside the bar

// Palette-friendly colours, one per list (cycles if there are more lists)
const LIST_COLORS = ["#F5CB5C", "#8FA898", "#D7A59A", "#9AA8C0"];

const STATUS = {
  done: { label: "Completed", bg: "#8FA898", fg: "#242423" },
  overdue: { label: "Overdue", bg: "#E15B5B", fg: "#FFFFFF" },
  soon: { label: "Due within 3 days", bg: "#F5CB5C", fg: "#242423" },
  ontrack: { label: "On track", bg: "#9AA8C0", fg: "#242423" },
};

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const diffDays = (a, b) => Math.round((startOfDay(a) - startOfDay(b)) / DAY_MS);
const fmt = (d) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

// Accepts "2026-09-25" or a full ISO string and always returns a local-midnight Date
const parseDay = (v) => {
  if (!v) return null;
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
    const [y, m, d] = v.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : startOfDay(d);
};

function Segmented({ options, value, onChange }) {
  return (
    <div className="flex bg-panel border border-border rounded-lg p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            "h-7 px-3 rounded-md text-xs font-semibold transition-colors",
            value === o.value
              ? "bg-accent text-textPrimary"
              : "text-textSecondary hover:bg-nested",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function LegendDot({ color, label, ring }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className={cx("w-3 h-3 rounded-sm", ring && "ring-2 ring-danger")}
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}

export default function TimelineView({ board, onCard }) {
  const [zoom, setZoom] = useState("days");
  const [colorBy, setColorBy] = useState("list");
  const scrollRef = useRef(null);
  const dayW = zoom === "days" ? 44 : 22;
  const today = useMemo(() => startOfDay(new Date()), []);

  // 1) Which cards have dates, and how wide the chart has to be
  const base = useMemo(() => {
    const scheduled = [];
    let unscheduled = 0;
    board.lists.forEach((list, li) => {
      list.cards.forEach((card) => {
        const due = parseDay(card.due_date);
        if (!due) {
          unscheduled += 1;
          return;
        }
        const created = parseDay(card.created_at);
        const start = created && created < due ? created : due;
        scheduled.push({ card, list, li, start, end: due });
      });
    });
    const t = today.getTime();
    const min = Math.min(t, ...scheduled.map((s) => s.start.getTime()));
    const max = Math.max(t, ...scheduled.map((s) => s.end.getTime()));
    // always show some past and plenty of future so the chart never feels cramped
    const rangeStart = addDays(
      new Date(Math.min(min - 3 * DAY_MS, t - 14 * DAY_MS)),
      0,
    );
    const rangeEnd = addDays(
      new Date(Math.max(max + 10 * DAY_MS, t + 60 * DAY_MS)),
      0,
    );
    const totalDays = diffDays(rangeEnd, rangeStart) + 1;
    return {
      scheduled,
      unscheduled,
      rangeStart: startOfDay(rangeStart),
      totalDays,
    };
  }, [board, today]);

  const { scheduled, unscheduled, rangeStart, totalDays } = base;
  const totalW = totalDays * dayW;
  const todayIdx = diffDays(today, rangeStart);

  const days = useMemo(
    () => Array.from({ length: totalDays }, (_, i) => addDays(rangeStart, i)),
    [rangeStart, totalDays],
  );

  const months = useMemo(() => {
    const out = [];
    days.forEach((d) => {
      const key = d.getFullYear() * 12 + d.getMonth();
      const last = out[out.length - 1];
      if (last && last.key === key) {
        last.len += 1;
      } else {
        out.push({
          key,
          len: 1,
          label: d.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          }),
          short: d.toLocaleDateString("en-US", { month: "short" }),
        });
      }
    });
    return out;
  }, [days]);

  // 2) Pixel layout for every lane: bar position + stacking rows so bars never overlap
  const lanes = useMemo(
    () =>
      board.lists.map((list, li) => {
        const items = scheduled
          .filter((s) => s.list.id === list.id)
          .map((s) => {
            const left = diffDays(s.start, rangeStart) * dayW + 2;
            const width = (diffDays(s.end, s.start) + 1) * dayW - 4;
            const outside = width < INSIDE_MIN;
            const labelW = outside
              ? Math.min(s.card.title.length * 6.8 + 12, 220)
              : 0;
            return {
              ...s,
              left,
              width,
              outside,
              right: left + width + (outside ? 8 + labelW : 0),
            };
          })
          .sort((a, b) => a.left - b.left || b.width - a.width);

        const rowEnds = [];
        items.forEach((it) => {
          let r = rowEnds.findIndex((end) => it.left >= end + 8);
          if (r === -1) {
            r = rowEnds.length;
            rowEnds.push(0);
          }
          rowEnds[r] = it.right;
          it.row = r;
        });

        return {
          list,
          color: LIST_COLORS[li % LIST_COLORS.length],
          items,
          height: rowEnds.length
            ? LANE_PAD + rowEnds.length * ROW_H + 4
            : MIN_LANE_H,
        };
      }),
    [board, scheduled, rangeStart, dayW],
  );

  // weekend shading: one repeating gradient instead of hundreds of divs
  const satIdx = (6 - rangeStart.getDay() + 7) % 7;
  const weekendBg = {
    backgroundImage: `linear-gradient(to right, rgba(207,219,213,0.5) ${dayW * 2}px, transparent ${dayW * 2}px)`,
    backgroundSize: `${dayW * 7}px 100%`,
    backgroundPosition: `${satIdx * dayW}px 0`,
    backgroundRepeat: "repeat-x",
  };

  const scrollToToday = (behavior = "auto") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      left: Math.max(0, todayIdx * dayW - (el.clientWidth - LABEL_W) * 0.25),
      behavior,
    });
  };

  const hasData = scheduled.length > 0;
  useEffect(() => {
    scrollToToday("auto");
  }, [dayW, hasData]);

  if (!hasData) {
    return (
      <div className="flex-1 overflow-y-auto p-5 md:p-7 max-w-5xl w-full mx-auto animate-fade-in">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-1">Timeline</h2>
          <p className="text-sm text-textSecondary">
            Track when work starts and is due, across every list.
          </p>
        </div>
        <div className="bg-panel border border-border rounded-xl p-10 text-center">
          <CalendarClock
            size={28}
            className="mx-auto text-textSecondary mb-3"
          />
          <p className="text-sm font-semibold">No cards are scheduled yet</p>
          <p className="text-xs text-textSecondary mt-1">
            Open a card and set a due date. It will appear here as a bar.
          </p>
        </div>
      </div>
    );
  }

  const overdueCount = scheduled.filter(
    (s) => !s.card.is_completed && s.end < today,
  ).length;

  return (
    <div className="flex-1 min-h-0 flex flex-col p-5 md:p-7 animate-fade-in">
      <div className="mb-4">
        <h2 className="text-2xl font-bold mb-1">Timeline</h2>
        <p className="text-sm text-textSecondary">
          See when every card starts and when it's due. Click a bar to open the
          card.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <button
          onClick={() => scrollToToday("smooth")}
          className="h-8 px-3 rounded-lg border border-border bg-panel text-xs font-semibold hover:bg-nested transition-colors"
        >
          Today
        </button>
        <Segmented
          value={zoom}
          onChange={setZoom}
          options={[
            { value: "days", label: "Days" },
            { value: "weeks", label: "Weeks" },
          ]}
        />
        <div className="flex items-center gap-2">
          <span className="text-xs text-textSecondary">Color by</span>
          <Segmented
            value={colorBy}
            onChange={setColorBy}
            options={[
              { value: "list", label: "List" },
              { value: "status", label: "Status" },
            ]}
          />
        </div>
        <div className="ml-auto text-xs text-textSecondary">
          {scheduled.length} scheduled · {overdueCount} overdue
          {unscheduled > 0 && ` · ${unscheduled} without a due date`}
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col bg-panel border border-border rounded-xl overflow-hidden">
        <div ref={scrollRef} className="flex-1 min-h-0 overflow-auto">
          <div style={{ minWidth: LABEL_W + totalW }}>
            {/* header: months + days */}
            <div className="sticky top-0 z-30 flex bg-panel border-b border-border">
              <div
                className="sticky left-0 z-10 shrink-0 bg-panel border-r border-border px-4 flex items-end pb-2"
                style={{ width: LABEL_W }}
              >
                <span className="text-[11px] font-bold uppercase tracking-wide text-textSecondary">
                  Lists
                </span>
              </div>
              <div className="flex-1" style={{ minWidth: totalW }}>
                <div className="flex h-8 border-b border-border/60">
                  {months.map((m) => (
                    <div
                      key={m.key}
                      className="shrink-0 border-l border-border/60 first:border-l-0"
                      style={{ width: m.len * dayW }}
                    >
                      <span
                        className="sticky inline-block px-2 leading-8 text-xs font-bold whitespace-nowrap"
                        style={{ left: LABEL_W }}
                      >
                        {m.len * dayW < 110 ? m.short : m.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex h-10">
                  {days.map((d, i) => {
                    const weekend = d.getDay() === 0 || d.getDay() === 6;
                    const isToday = i === todayIdx;
                    return (
                      <div
                        key={i}
                        className={cx(
                          "shrink-0 flex flex-col items-center justify-center text-textSecondary",
                          weekend && "bg-nested/50",
                        )}
                        style={{ width: dayW }}
                      >
                        {dayW >= 40 && (
                          <span className="text-[9px] uppercase leading-none mb-0.5">
                            {d.toLocaleDateString("en-US", {
                              weekday: "short",
                            })}
                          </span>
                        )}
                        <span
                          className={cx(
                            "leading-none",
                            dayW >= 40 ? "text-xs" : "text-[10px]",
                            isToday &&
                              cx(
                                "bg-accent text-textPrimary font-bold rounded-full flex items-center justify-center",
                                dayW >= 40 ? "w-6 h-6" : "w-5 h-5",
                              ),
                          )}
                        >
                          {d.getDate()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* one swimlane per list */}
            {lanes.map((lane) => (
              <div
                key={lane.list.id}
                className="flex border-b border-border last:border-b-0"
              >
                <div
                  className="sticky left-0 z-20 shrink-0 bg-panel border-r border-border px-4 pt-3"
                  style={{ width: LABEL_W }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{
                        backgroundColor:
                          colorBy === "list" ? lane.color : "#CFDBD5",
                      }}
                    />
                    <span className="text-sm font-semibold truncate">
                      {lane.list.name}
                    </span>
                  </div>
                  <div className="text-[11px] text-textSecondary mt-0.5 pl-[18px]">
                    {lane.items.length} scheduled
                  </div>
                </div>

                <div
                  className="relative flex-1"
                  style={{
                    minWidth: totalW,
                    height: lane.height,
                    ...weekendBg,
                  }}
                >
                  {todayIdx >= 0 && todayIdx < totalDays && (
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-accent"
                      style={{ left: todayIdx * dayW + dayW / 2 - 1 }}
                    />
                  )}

                  {lane.items.map((it) => {
                    const done = !!it.card.is_completed;
                    const overdue = !done && it.end < today;
                    const status = done
                      ? "done"
                      : overdue
                        ? "overdue"
                        : diffDays(it.end, today) <= 3
                          ? "soon"
                          : "ontrack";
                    const bg =
                      colorBy === "status" ? STATUS[status].bg : lane.color;
                    const fg =
                      colorBy === "status" ? STATUS[status].fg : "#242423";
                    const assignee = it.card.assignees?.[0];

                    return (
                      <button
                        key={it.card.id}
                        onClick={() => onCard?.(it.card)}
                        title={`${it.card.title}\n${fmt(it.start)} → ${fmt(it.end)}`}
                        className="group absolute z-10 flex items-center gap-2 text-left"
                        style={{
                          left: it.left,
                          top: LANE_PAD + it.row * ROW_H,
                          height: BAR_H,
                          width: it.right - it.left,
                        }}
                      >
                        <span
                          className={cx(
                            "h-full rounded-lg flex items-center gap-1.5 px-1 shrink-0 shadow-soft transition-all group-hover:shadow-medium group-hover:brightness-95",
                            colorBy === "list" &&
                              overdue &&
                              "ring-2 ring-danger",
                          )}
                          style={{
                            width: it.width,
                            backgroundColor: bg,
                            color: fg,
                            opacity: done && colorBy === "list" ? 0.6 : 1,
                          }}
                        >
                          {assignee && it.width >= 44 && (
                            <Avatar user={assignee} />
                          )}
                          {!it.outside && (
                            <span
                              className={cx(
                                "truncate min-w-0 text-xs font-semibold px-1",
                                done && "line-through",
                              )}
                            >
                              {it.card.title}
                            </span>
                          )}
                          {done && !it.outside && (
                            <Check
                              size={13}
                              className="ml-auto mr-1 shrink-0"
                            />
                          )}
                        </span>
                        {it.outside && (
                          <span
                            className={cx(
                              "truncate min-w-0 text-xs font-medium",
                              done
                                ? "line-through text-textSecondary"
                                : "text-textPrimary",
                            )}
                          >
                            {it.card.title}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 border-t border-border text-[11px] text-textSecondary bg-panel">
          {colorBy === "status" ? (
            Object.values(STATUS).map((s) => (
              <LegendDot key={s.label} color={s.bg} label={s.label} />
            ))
          ) : (
            <>
              {lanes.map((l) => (
                <LegendDot
                  key={l.list.id}
                  color={l.color}
                  label={l.list.name}
                />
              ))}
              <LegendDot color="#F4F7EF" label="Overdue" ring />
            </>
          )}
          <span className="ml-auto hidden md:inline">
            Bars run from the day a card was created to its due date
          </span>
        </div>
      </div>
    </div>
  );
}
