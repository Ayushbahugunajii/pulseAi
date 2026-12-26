import { useEffect, useMemo, useRef, useState } from "react";
import { Check, CalendarClock, CalendarDays, Clock } from "lucide-react";
import { Avatar, AvatarStack } from "@/components/ui/Avatar";
import { usePulseStore } from "@/store/usePulseStore";
import { cx } from "@/lib/utils";

const EMPTY_TASKS = [];

const DAY_MS = 86400000;
const LABEL_W = 176;
const BAR_H = 34;
const ROW_H = 46;
const LANE_PAD = 12;
const MIN_LANE_H = 60;
const INSIDE_MIN = 120;

const LIST_COLORS = ["#1D1D1F", "#1B7A37", "#52525B", "#7C3AED"];

const STATUS = {
  done: { label: "Completed", bg: "#1B7A37", fg: "#FFFFFF" },
  overdue: { label: "Overdue", bg: "#D70015", fg: "#FFFFFF" },
  soon: { label: "Due within 3 days", bg: "#B25000", fg: "#FFFFFF" },
  ontrack: { label: "On track", bg: "#1D1D1F", fg: "#FFFFFF" },
};

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const diffDays = (a, b) => Math.round((startOfDay(a) - startOfDay(b)) / DAY_MS);
const fmt = (d) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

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
    <div className="flex bg-panelAlt border border-border rounded-full p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            "min-h-[36px] px-3.5 rounded-full text-[13px] leading-[18px] font-medium hig-transition cursor-pointer",
            value === o.value
              ? "bg-panel text-textPrimary font-semibold shadow-soft"
              : "text-textSecondary hover:text-textPrimary",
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
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const scrollRef = useRef(null);
  const dayW = zoom === "days" ? 44 : 22;
  const today = useMemo(() => startOfDay(new Date()), []);

  const user = usePulseStore((s) => s.user);
  const calendarTasksRaw = usePulseStore(
    (s) => s.calendarTasksByBoard[board.id],
  );
  const calendarTasks = calendarTasksRaw || EMPTY_TASKS;
  const fetchCalendarTasks = usePulseStore((s) => s.fetchCalendarTasks);
  const openCalendarModal = usePulseStore((s) => s.openCalendarModal);

  useEffect(() => {
    if (board?.id) {
      fetchCalendarTasks(board.id);
    }
  }, [board?.id, fetchCalendarTasks]);

  const monthCalendarTasks = useMemo(() => {
    return calendarTasks.filter(
      (t) => typeof t.task_date === "string" && t.task_date.startsWith(selectedMonth),
    );
  }, [calendarTasks, selectedMonth]);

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

    const calendarParsed = calendarTasks
      .map((t) => {
        const day = parseDay(t.task_date);
        return day ? { task: t, day } : null;
      })
      .filter(Boolean);

    const t = today.getTime();
    const min = Math.min(
      t,
      ...scheduled.map((s) => s.start.getTime()),
      ...calendarParsed.map((c) => c.day.getTime()),
    );
    const max = Math.max(
      t,
      ...scheduled.map((s) => s.end.getTime()),
      ...calendarParsed.map((c) => c.day.getTime()),
    );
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
      calendarParsed,
      unscheduled,
      rangeStart: startOfDay(rangeStart),
      totalDays,
    };
  }, [board, calendarTasks, today]);

  const { scheduled, calendarParsed, unscheduled, rangeStart, totalDays } = base;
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

  const satIdx = (6 - rangeStart.getDay() + 7) % 7;
  const weekendBg = {
    backgroundImage: `linear-gradient(to right, rgba(120,120,128,0.08) ${dayW * 2}px, transparent ${dayW * 2}px)`,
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

  const calendarLaneItems = useMemo(() => {
    const items = calendarParsed
      .filter(
        (c) =>
          typeof c.task.task_date === "string" &&
          c.task.task_date.startsWith(selectedMonth),
      )
      .map((c) => {
        const left = diffDays(c.day, rangeStart) * dayW + 2;
        const width = dayW - 4;
        const label = `${c.task.start_time} ${c.task.title}`;
        const outside = width < INSIDE_MIN;
        const labelW = outside ? Math.min(label.length * 6.8 + 16, 260) : 0;
        return {
          ...c,
          left,
          width,
          outside,
          right: left + width + (outside ? 8 + labelW : 0),
        };
      })
      .sort((a, b) => a.left - b.left || a.task.start_time.localeCompare(b.task.start_time));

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
      items,
      height: rowEnds.length
        ? LANE_PAD + rowEnds.length * ROW_H + 4
        : MIN_LANE_H,
    };
  }, [calendarParsed, selectedMonth, rangeStart, dayW]);

  const hasData = scheduled.length > 0 || calendarTasks.length > 0;
  useEffect(() => {
    scrollToToday("auto");
  }, [dayW, hasData]);

  if (!hasData) {
    return (
      <div className="flex-1 overflow-y-auto p-5 md:p-7 max-w-5xl w-full mx-auto animate-fade-in">
        <div className="mb-6">
          <h2 className="text-[22px] leading-[28px] font-semibold text-textPrimary mb-1">
            Timeline
          </h2>
          <p className="text-[15px] leading-[20px] text-textSecondary">
            Track when work starts and is due, across every list.
          </p>
        </div>
        <div className="bg-panel border border-border rounded-[14px] p-10 text-center shadow-soft">
          <CalendarClock
            size={28}
            className="mx-auto text-accent mb-3"
          />
          <p className="text-[17px] leading-[22px] font-semibold text-textPrimary">
            No cards are scheduled yet
          </p>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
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
    <div className="flex-1 min-h-0 flex flex-col p-4 sm:p-5 md:p-7 animate-fade-in">
      <div className="mb-4">
        <h2 className="text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary mb-1">
          Timeline
        </h2>
        <p className="text-[13px] leading-[18px] text-textSecondary">
          See when every card starts and when it's due. Click a bar to open the
          card.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <button
          type="button"
          onClick={() => scrollToToday("smooth")}
          className="min-h-[44px] px-4 rounded-full border border-border bg-panel text-[13px] leading-[18px] font-semibold text-textPrimary hover:bg-nested hig-transition cursor-pointer"
        >
          Today
        </button>
        <input
          type="month"
          aria-label="Filter calendar tasks by month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="min-h-[44px] px-3 rounded-full border border-border bg-panel text-[13px] font-semibold text-textPrimary outline-none focus:border-accent"
        />
        <button
          type="button"
          onClick={() => openCalendarModal(board.id)}
          className="min-h-[44px] px-3.5 rounded-full bg-black text-white text-[13px] font-semibold flex items-center gap-1.5 hover:opacity-90 hig-transition cursor-pointer"
        >
          <CalendarDays size={14} />
          Manage Calendar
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
          <span className="text-[13px] leading-[18px] text-textSecondary">
            Color by
          </span>
          <Segmented
            value={colorBy}
            onChange={setColorBy}
            options={[
              { value: "list", label: "List" },
              { value: "status", label: "Status" },
            ]}
          />
        </div>
        <div className="ml-auto text-[13px] leading-[18px] text-textSecondary">
          {scheduled.length} cards · {monthCalendarTasks.length} calendar tasks
          {overdueCount > 0 && ` · ${overdueCount} overdue`}
          {unscheduled > 0 && ` · ${unscheduled} without due date`}
        </div>
      </div>

      {/* Synchronized Month Calendar Tasks Strip */}
      <div className="mb-3 bg-panel border border-border rounded-[14px] p-3 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <CalendarDays size={15} className="text-textPrimary" />
            <span className="text-[13px] font-bold text-textPrimary">
              Calendar Schedule ·{" "}
              {new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString(
                "en-US",
                { month: "long", year: "numeric" },
              )}
            </span>
          </div>
          <span className="text-[12px] text-textSecondary">
            Synced with Calendar modal — edits & deletes update both views
          </span>
        </div>

        {monthCalendarTasks.length === 0 ? (
          <div className="text-[12px] text-textSecondary bg-panelAlt border border-border rounded-[10px] px-3 py-2">
            No calendar tasks scheduled for this month.
          </div>
        ) : (
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {monthCalendarTasks.map((t) => {
              const mine = (t.assignees || []).some((a) => a.id === user?.id);
              const dateLabel = parseDay(t.task_date)?.toLocaleDateString(
                "en-US",
                { weekday: "short", month: "short", day: "numeric" },
              );
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => openCalendarModal(board.id)}
                  className={cx(
                    "shrink-0 min-w-[230px] max-w-[280px] text-left rounded-[12px] border p-2.5 hig-transition cursor-pointer",
                    mine
                      ? "bg-black text-white border-black shadow-soft"
                      : "bg-panelAlt border-border text-textPrimary hover:bg-nested",
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono opacity-85">
                    <span>{dateLabel}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={10} />
                      {t.start_time}–{t.end_time}
                    </span>
                  </div>
                  <div className="text-[13px] font-semibold truncate mt-1">
                    {t.title}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-2">
                    {t.assignees?.length > 0 ? (
                      <AvatarStack people={t.assignees} max={3} size="xs" />
                    ) : (
                      <span
                        className={cx(
                          "text-[11px]",
                          mine ? "text-white/70" : "text-textSecondary",
                        )}
                      >
                        Unassigned
                      </span>
                    )}
                    {mine && (
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-white text-black">
                        You
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 flex flex-col bg-panel border border-border rounded-[14px] overflow-hidden shadow-soft">
        <div ref={scrollRef} className="flex-1 min-h-0 overflow-auto">
          <div style={{ minWidth: LABEL_W + totalW }}>
            {/* header: months + days */}
            <div className="sticky top-0 z-30 flex bg-panel border-b border-border">
              <div
                className="sticky left-0 z-10 shrink-0 bg-panel border-r border-border px-4 flex items-end pb-2"
                style={{ width: LABEL_W }}
              >
                <span className="text-[12px] leading-[16px] font-semibold uppercase tracking-wide text-textSecondary">
                  Lists
                </span>
              </div>
              <div className="flex-1" style={{ minWidth: totalW }}>
                <div className="flex h-8 border-b border-border">
                  {months.map((m) => (
                    <div
                      key={m.key}
                      className="shrink-0 border-l border-border first:border-l-0"
                      style={{ width: m.len * dayW }}
                    >
                      <span
                        className="sticky inline-block px-2 leading-8 text-[12px] font-semibold text-textPrimary whitespace-nowrap"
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
                          weekend && "bg-panelAlt",
                        )}
                        style={{ width: dayW }}
                      >
                        {dayW >= 40 && (
                          <span className="text-[10px] uppercase leading-none mb-0.5">
                            {d.toLocaleDateString("en-US", {
                              weekday: "short",
                            })}
                          </span>
                        )}
                        <span
                          className={cx(
                            "leading-none",
                            dayW >= 40 ? "text-[12px]" : "text-[10px]",
                            isToday &&
                              cx(
                                "bg-accent text-accentFg font-bold rounded-full flex items-center justify-center",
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

            {/* Calendar Tasks swimlane */}
            {calendarLaneItems.items.length > 0 && (
              <div className="flex border-b border-border bg-panelAlt/30">
                <div
                  className="sticky left-0 z-20 shrink-0 bg-panel border-r border-border px-4 pt-3"
                  style={{ width: LABEL_W }}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm shrink-0 bg-black dark:bg-white" />
                    <span className="text-[15px] leading-[20px] font-semibold text-textPrimary truncate">
                      Calendar Tasks
                    </span>
                  </div>
                  <div className="text-[12px] leading-[16px] text-textSecondary mt-0.5 pl-[18px]">
                    {calendarLaneItems.items.length} this month
                  </div>
                </div>

                <div
                  className="relative flex-1"
                  style={{
                    minWidth: totalW,
                    height: calendarLaneItems.height,
                    ...weekendBg,
                  }}
                >
                  {todayIdx >= 0 && todayIdx < totalDays && (
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-accent"
                      style={{ left: todayIdx * dayW + dayW / 2 - 1 }}
                    />
                  )}

                  {calendarLaneItems.items.map((it) => {
                    const t = it.task;
                    const assignee = t.assignees?.[0];
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openCalendarModal(board.id)}
                        title={`${t.task_date} · ${t.start_time}–${t.end_time}\n${t.title}`}
                        className="group absolute z-10 flex items-center gap-2 text-left cursor-pointer"
                        style={{
                          left: it.left,
                          top: LANE_PAD + it.row * ROW_H,
                          height: BAR_H,
                          width: it.right - it.left,
                        }}
                      >
                        <span
                          className="h-full rounded-[10px] bg-black text-white flex items-center gap-1.5 px-1.5 shrink-0 shadow-soft hig-transition group-hover:shadow-medium"
                          style={{ width: it.width }}
                        >
                          {assignee && it.width >= 36 && (
                            <Avatar user={assignee} />
                          )}
                          {!it.outside && (
                            <span className="truncate min-w-0 text-[12px] leading-[16px] font-semibold px-1">
                              {t.start_time} · {t.title}
                            </span>
                          )}
                        </span>
                        {it.outside && (
                          <span className="truncate min-w-0 text-[12px] leading-[16px] font-semibold text-textPrimary">
                            {t.start_time}–{t.end_time} · {t.title}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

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
                          colorBy === "list" ? lane.color : "var(--pulse-text-secondary)",
                      }}
                    />
                    <span className="text-[15px] leading-[20px] font-semibold text-textPrimary truncate">
                      {lane.list.name}
                    </span>
                  </div>
                  <div className="text-[12px] leading-[16px] text-textSecondary mt-0.5 pl-[18px]">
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
                      colorBy === "status" ? STATUS[status].fg : "#FFFFFF";
                    const assignee = it.card.assignees?.[0];

                    return (
                      <button
                        key={it.card.id}
                        type="button"
                        onClick={() => onCard?.(it.card)}
                        title={`${it.card.title}\n${fmt(it.start)} → ${fmt(it.end)}`}
                        className="group absolute z-10 flex items-center gap-2 text-left cursor-pointer"
                        style={{
                          left: it.left,
                          top: LANE_PAD + it.row * ROW_H,
                          height: BAR_H,
                          width: it.right - it.left,
                        }}
                      >
                        <span
                          className={cx(
                            "h-full rounded-[10px] flex items-center gap-1.5 px-1.5 shrink-0 shadow-soft hig-transition group-hover:shadow-medium group-hover:brightness-95",
                            colorBy === "list" &&
                              overdue &&
                              "ring-2 ring-danger",
                          )}
                          style={{
                            width: it.width,
                            backgroundColor: bg,
                            color: fg,
                            opacity: done && colorBy === "list" ? 0.65 : 1,
                          }}
                        >
                          {assignee && it.width >= 44 && (
                            <Avatar user={assignee} />
                          )}
                          {!it.outside && (
                            <span
                              className={cx(
                                "truncate min-w-0 text-[12px] leading-[16px] font-semibold px-1",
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
                              "truncate min-w-0 text-[12px] leading-[16px] font-medium",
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

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 border-t border-border text-[12px] leading-[16px] text-textSecondary bg-panel">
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
              <LegendDot color="var(--pulse-surface-alt)" label="Overdue" ring />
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
