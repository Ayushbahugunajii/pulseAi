import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Layers,
  Sparkles,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { cx, fmtDate, isOverdue } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";

function CustomChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-panel border border-border rounded-[10px] px-3.5 py-2.5 shadow-medium text-[13px] leading-[18px]">
      <div className="font-semibold text-textPrimary mb-1.5">{label}</div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-textSecondary">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-textPrimary">
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WorkloadView({ board, cards = [] }) {
  const { workspaceMembers, fetchWorkspaceMembers } = usePulseStore();
  const [filterMode, setFilterMode] = useState("all");
  const [expandedIds, setExpandedIds] = useState({});

  useEffect(() => {
    fetchWorkspaceMembers();
  }, [fetchWorkspaceMembers]);

  const listsById = useMemo(() => {
    const map = {};
    (board?.lists || []).forEach((l) => {
      map[l.id] = l.name;
    });
    return map;
  }, [board]);

  const { memberData, unassignedCount, totals } = useMemo(() => {
    let totalAssigned = 0;
    let totalDone = 0;
    let totalOverdue = 0;

    const data = workspaceMembers.map((u) => {
      const memberCards = cards.filter((c) =>
        (c.assignees || []).some((a) => a.id === u.id),
      );
      const done = memberCards.filter(
        (c) =>
          c.is_completed || listsById[c.list_id]?.toLowerCase() === "done",
      ).length;
      const inProgress = memberCards.length - done;
      const overdue = memberCards.filter(
        (c) => !c.is_completed && c.due_date && isOverdue(c.due_date),
      ).length;

      const loadPct = Math.min(Math.round((inProgress / 5) * 100), 100);
      const completionPct =
        memberCards.length > 0
          ? Math.round((done / memberCards.length) * 100)
          : 0;

      totalAssigned += memberCards.length;
      totalDone += done;
      totalOverdue += overdue;

      return {
        user: u,
        total: memberCards.length,
        done,
        inProgress,
        overdue,
        loadPct,
        completionPct,
        cards: memberCards,
      };
    });

    const unassigned = cards.filter((c) => !(c.assignees || []).length).length;

    return {
      memberData: data,
      unassignedCount: unassigned,
      totals: {
        members: workspaceMembers.length,
        assigned: totalAssigned,
        done: totalDone,
        overdue: totalOverdue,
      },
    };
  }, [workspaceMembers, cards, listsById]);

  const filteredMembers = useMemo(() => {
    if (filterMode === "active")
      return memberData.filter((m) => m.inProgress > 0);
    if (filterMode === "overloaded")
      return memberData.filter((m) => m.loadPct >= 80 || m.overdue > 0);
    return memberData;
  }, [memberData, filterMode]);

  const chartData = useMemo(
    () =>
      memberData.map((m) => ({
        name: (m.user.name || "Member").split(" ")[0],
        Done: m.done,
        Active: m.inProgress,
      })),
    [memberData],
  );

  const toggleExpand = (id) =>
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  if (workspaceMembers.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-5 md:p-7 max-w-6xl w-full mx-auto animate-fade-in">
        <div className="bg-panel border border-border rounded-[14px] p-10 text-center max-w-md mx-auto mt-8 shadow-soft">
          <div className="w-12 h-12 rounded-[14px] bg-accentTint text-accent flex items-center justify-center mx-auto mb-4">
            <Users size={22} />
          </div>
          <h2 className="text-[17px] leading-[22px] font-semibold text-textPrimary mb-1">
            No workspace members yet
          </h2>
          <p className="text-[15px] leading-[20px] text-textSecondary">
            Invite teammates from Settings → Members to distribute cards and
            monitor sprint capacity here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 md:p-7 max-w-6xl w-full mx-auto space-y-6 animate-fade-in">
      {/* Header + Filter bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary">
              Team Workload
            </h2>
            <span className="text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-accentTint text-accent">
              {totals.members} {totals.members === 1 ? "Member" : "Members"}
            </span>
          </div>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Real-time capacity, task balance, and completion across{" "}
            {board?.name || "this board"}.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-panelAlt border border-border p-1 rounded-full self-start sm:self-auto">
          {[
            { id: "all", label: "All Members" },
            { id: "active", label: "With Active" },
            { id: "overloaded", label: "At Risk" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={cx(
                "min-h-[36px] px-3.5 rounded-full text-[13px] leading-[18px] font-medium hig-transition cursor-pointer",
                filterMode === tab.id
                  ? "bg-panel text-textPrimary font-semibold shadow-soft"
                  : "text-textSecondary hover:text-textPrimary",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Assigned Tasks
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-accentTint text-accent flex items-center justify-center">
              <Layers size={15} />
            </div>
          </div>
          <div className="text-[28px] leading-[34px] font-bold text-textPrimary">
            {totals.assigned}
          </div>
          <div className="text-[13px] leading-[18px] text-textSecondary mt-1">
            {unassignedCount} unassigned{" "}
            {unassignedCount === 1 ? "card" : "cards"}
          </div>
        </div>

        <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Completed
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-success/15 text-success flex items-center justify-center">
              <CheckCircle2 size={15} />
            </div>
          </div>
          <div className="text-[28px] leading-[34px] font-bold text-textPrimary">
            {totals.done}
          </div>
          <div className="text-[13px] leading-[18px] text-success mt-1 font-medium">
            {totals.assigned > 0
              ? `${Math.round((totals.done / totals.assigned) * 100)}% of assigned work`
              : "No assigned tasks yet"}
          </div>
        </div>

        <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              In Progress
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-panelAlt text-textPrimary flex items-center justify-center">
              <Clock size={15} />
            </div>
          </div>
          <div className="text-[28px] leading-[34px] font-bold text-textPrimary">
            {Math.max(totals.assigned - totals.done, 0)}
          </div>
          <div className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Avg{" "}
            {totals.members > 0
              ? ((totals.assigned - totals.done) / totals.members).toFixed(1)
              : 0}{" "}
            active / person
          </div>
        </div>

        <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Overdue
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-danger/10 text-danger flex items-center justify-center">
              <AlertTriangle size={15} />
            </div>
          </div>
          <div
            className={cx(
              "text-[28px] leading-[34px] font-bold",
              totals.overdue > 0 ? "text-danger" : "text-textPrimary",
            )}
          >
            {totals.overdue}
          </div>
          <div className="text-[13px] leading-[18px] text-textSecondary mt-1">
            {totals.overdue === 0
              ? "All schedules on track"
              : "Needs priority attention"}
          </div>
        </div>
      </div>

      {/* Distribution Chart */}
      <div className="bg-panel border border-border rounded-[14px] p-5 shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary">
              Workload Distribution
            </h3>
            <p className="text-[13px] leading-[18px] text-textSecondary">
              Completed vs active cards per team member
            </p>
          </div>
          <div className="flex items-center gap-4 text-[13px] leading-[18px] text-textSecondary">
            <span className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: "var(--pulse-success)" }}
              />
              Done
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: "var(--pulse-accent)" }}
              />
              Active
            </span>
          </div>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barSize={36}>
              <CartesianGrid
                stroke="var(--pulse-border)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "var(--pulse-text-secondary)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "var(--pulse-text-secondary)" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<CustomChartTooltip />}
                cursor={{ fill: "rgba(120, 120, 128, 0.08)" }}
              />
              <Bar
                dataKey="Done"
                stackId="a"
                fill="var(--pulse-success)"
                radius={[0, 0, 6, 6]}
              />
              <Bar
                dataKey="Active"
                stackId="a"
                fill="var(--pulse-accent)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Member Capacity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMembers.length === 0 ? (
          <div className="md:col-span-2 bg-panel border border-border rounded-[14px] p-8 text-center text-[15px] leading-[20px] text-textSecondary">
            <Sparkles size={18} className="mx-auto mb-2 text-accent" />
            No team members match this filter.
          </div>
        ) : (
          filteredMembers.map((m) => {
            const isExpanded = !!expandedIds[m.user.id];
            const visibleCards = isExpanded ? m.cards : m.cards.slice(0, 3);
            const statusTone =
              m.loadPct >= 85 || m.overdue > 0
                ? {
                    badge: "bg-danger/10 text-danger",
                    bar: "bg-danger",
                    label: "Heavy Load",
                  }
                : m.loadPct >= 50
                  ? {
                      badge: "bg-accentTint text-accent",
                      bar: "bg-accent",
                      label: "Balanced",
                    }
                  : {
                      badge: "bg-success/15 text-success",
                      bar: "bg-success",
                      label: "Available",
                    };

            return (
              <div
                key={m.user.id}
                className="bg-panel border border-border rounded-[14px] p-5 shadow-soft flex flex-col justify-between hig-transition hover:shadow-medium"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar user={m.user} size="md" />
                      <div className="min-w-0">
                        <div className="text-[15px] leading-[20px] font-semibold text-textPrimary truncate">
                          {m.user.name}
                        </div>
                        <div className="text-[13px] leading-[18px] text-textSecondary truncate">
                          {m.total === 0
                            ? "No cards assigned"
                            : `${m.done} done · ${m.inProgress} active`}
                          {m.overdue > 0 && (
                            <span className="text-danger font-medium">
                              {" "}
                              · {m.overdue} overdue
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      className={cx(
                        "text-[12px] leading-[16px] font-semibold px-2.5 py-1 rounded-full shrink-0",
                        statusTone.badge,
                      )}
                    >
                      {statusTone.label}
                    </span>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between text-[13px] leading-[18px] mb-1.5">
                      <span className="text-textSecondary font-medium">
                        Active Capacity
                      </span>
                      <span className="font-semibold text-textPrimary">
                        {m.loadPct}%
                      </span>
                    </div>
                    <div className="h-2 bg-nested rounded-full overflow-hidden">
                      <div
                        className={cx(
                          "h-full rounded-full hig-transition",
                          statusTone.bar,
                        )}
                        style={{
                          width: `${Math.max(m.loadPct, m.total > 0 ? 8 : 0)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {m.cards.length > 0 ? (
                    <div className="space-y-2">
                      {visibleCards.map((c) => {
                        const listName = listsById[c.list_id] || "List";
                        const cardOverdue =
                          !c.is_completed &&
                          c.due_date &&
                          isOverdue(c.due_date);
                        return (
                          <div
                            key={c.id}
                            className="flex items-center justify-between gap-2 text-[13px] leading-[18px] bg-panelAlt border border-border rounded-[10px] px-3 py-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={cx(
                                  "w-2 h-2 rounded-full shrink-0",
                                  c.is_completed
                                    ? "bg-success"
                                    : cardOverdue
                                      ? "bg-danger"
                                      : "bg-accent",
                                )}
                              />
                              <span
                                className={cx(
                                  "font-medium truncate text-textPrimary",
                                  c.is_completed &&
                                    "line-through text-textSecondary",
                                )}
                              >
                                {c.title}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 text-[12px] leading-[16px] text-textSecondary">
                              <span className="px-2 py-0.5 rounded-md bg-panel border border-border font-medium">
                                {listName}
                              </span>
                              {c.due_date && (
                                <span
                                  className={cx(
                                    "flex items-center gap-1",
                                    cardOverdue
                                      ? "text-danger font-semibold"
                                      : "",
                                  )}
                                >
                                  <CalendarDays size={12} />
                                  {fmtDate(c.due_date)}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-[13px] leading-[18px] text-textSecondary bg-panelAlt border border-border rounded-[10px] px-3 py-4 text-center">
                      Available to pick up upcoming sprint tasks
                    </div>
                  )}
                </div>

                {m.cards.length > 3 && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(m.user.id)}
                    className="mt-3 w-full min-h-[44px] flex items-center justify-center gap-1 text-[13px] leading-[18px] font-semibold text-accent hover:bg-accentTint rounded-full hig-transition cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        Show fewer <ChevronUp size={15} />
                      </>
                    ) : (
                      <>
                        Show all {m.cards.length} cards{" "}
                        <ChevronDown size={15} />
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
