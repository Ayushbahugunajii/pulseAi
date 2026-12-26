import { useMemo } from "react";
import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Sparkles,
  CheckCircle2,
  Flame,
  TrendingDown,
  Target,
  Activity,
} from "lucide-react";
import { cx } from "@/lib/utils";

function BurndownTooltip({ active, payload, label }) {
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
              {entry.value} tasks
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BurndownView({ board, cards = [] }) {
  const {
    chartData,
    totalScope,
    completed,
    remaining,
    completionRate,
    status,
  } = useMemo(() => {
    const totalScope = cards.length;
    const completed = cards.filter((c) => c.is_completed).length;
    const remaining = totalScope - completed;
    const completionRate =
      totalScope > 0 ? Math.round((completed / totalScope) * 100) : 0;

    if (totalScope === 0) {
      return {
        chartData: [],
        totalScope,
        completed,
        remaining,
        completionRate: 0,
        status: "empty",
      };
    }

    const createdDates = cards
      .map((c) => c.created_at && new Date(c.created_at))
      .filter(Boolean);
    const start = createdDates.length
      ? new Date(Math.min(...createdDates.map((d) => d.getTime())))
      : board?.created_at
        ? new Date(board.created_at)
        : new Date();

    const today = new Date();
    const end =
      today.getTime() > start.getTime()
        ? today
        : new Date(start.getTime() + 6 * 86400000);

    const totalDays = Math.max(Math.round((end - start) / 86400000), 1);
    const pointCount = Math.min(totalDays + 1, 8);
    const step = totalDays / (pointCount - 1);

    const fmt = (d) =>
      d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const data = Array.from({ length: pointCount }, (_, i) => {
      const dayOffset = Math.round(step * i);
      const pointDate = new Date(start.getTime() + dayOffset * 86400000);

      const ideal = Math.max(
        Math.round(totalScope - (totalScope * dayOffset) / totalDays),
        0,
      );

      const completedByThisDate = cards.filter(
        (c) =>
          c.is_completed &&
          c.completed_at &&
          new Date(c.completed_at) <= pointDate,
      ).length;
      const actual = totalScope - completedByThisDate;

      return { name: fmt(pointDate), Ideal: ideal, Actual: actual };
    });

    const last = data[data.length - 1];
    const status =
      last.Actual > last.Ideal
        ? "behind"
        : last.Actual < last.Ideal
          ? "ahead"
          : "onTrack";

    return {
      chartData: data,
      totalScope,
      completed,
      remaining,
      completionRate,
      status,
    };
  }, [cards, board]);

  const statusConfig = {
    ahead: {
      label: "Ahead of Schedule",
      badgeCls: "bg-success/15 text-success",
      insight: `Great momentum! Your team is burning down tasks faster than the ideal curve with ${remaining} task${remaining === 1 ? "" : "s"} left.`,
    },
    onTrack: {
      label: "On Track",
      badgeCls: "bg-accentTint text-accent",
      insight: `Steady pace! Execution matches the planned sprint trajectory with ${remaining} task${remaining === 1 ? "" : "s"} remaining.`,
    },
    behind: {
      label: "Needs Focus",
      badgeCls: "bg-danger/10 text-danger",
      insight: `Currently trending above the ideal burndown curve. Prioritizing ${remaining} remaining task${remaining === 1 ? "" : "s"} will close the gap.`,
    },
    empty: {
      label: "Waiting for Tasks",
      badgeCls: "bg-nested text-textSecondary",
      insight:
        "Add cards to this board to start tracking burndown velocity and completion momentum.",
    },
  }[status];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 md:p-7 max-w-6xl w-full mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary">
              Sprint Burndown
            </h2>
            <span
              className={cx(
                "text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full",
                statusConfig.badgeCls,
              )}
            >
              {statusConfig.label}
            </span>
          </div>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Track remaining scope against your ideal delivery line for{" "}
            {board?.name || "this board"}.
          </p>
        </div>

        <div className="flex items-center gap-4 text-[13px] leading-[18px] text-textSecondary bg-panel border border-border rounded-[10px] px-3.5 py-2 shadow-soft self-start sm:self-auto">
          <span className="flex items-center gap-1.5">
            <span
              className="w-3 h-0.5 inline-block"
              style={{ backgroundColor: "var(--pulse-success)" }}
            />
            Ideal Pace
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: "var(--pulse-accent)" }}
            />
            Actual Remaining
          </span>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Total Scope
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-panelAlt text-textPrimary flex items-center justify-center">
              <Target size={15} />
            </div>
          </div>
          <div className="text-[28px] leading-[34px] font-bold text-textPrimary">
            {totalScope}
          </div>
          <div className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Cards tracked in sprint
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
          <div className="text-[28px] leading-[34px] font-bold text-success">
            {completed}
          </div>
          <div className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Finished & verified
          </div>
        </div>

        <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Remaining
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-accentTint text-accent flex items-center justify-center">
              <Flame size={15} />
            </div>
          </div>
          <div className="text-[28px] leading-[34px] font-bold text-textPrimary">
            {remaining}
          </div>
          <div className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Open work items left
          </div>
        </div>

        <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Completion
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-accentTint text-accent flex items-center justify-center">
              <Activity size={15} />
            </div>
          </div>
          <div className="text-[28px] leading-[34px] font-bold text-textPrimary">
            {completionRate}%
          </div>
          <div className="h-1.5 bg-nested rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-success rounded-full hig-transition"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="bg-panel border border-border rounded-[14px] p-5 md:p-6 shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingDown size={18} className="text-accent" />
            <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary">
              Burndown Trajectory
            </h3>
          </div>
          <span className="text-[13px] leading-[18px] text-textSecondary">
            {totalScope > 0
              ? `${completed} of ${totalScope} cleared`
              : "No tasks yet"}
          </span>
        </div>

        {chartData.length > 0 ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="actualBurnGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="var(--pulse-accent)"
                      stopOpacity={0.28}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--pulse-accent)"
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>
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
                <Tooltip content={<BurndownTooltip />} />
                <Area
                  type="monotone"
                  dataKey="Actual"
                  stroke="var(--pulse-accent)"
                  strokeWidth={2.5}
                  fill="url(#actualBurnGrad)"
                  dot={{
                    r: 4,
                    fill: "var(--pulse-accent)",
                    strokeWidth: 2,
                    stroke: "var(--pulse-surface)",
                  }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="Ideal"
                  stroke="var(--pulse-success)"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-60 flex items-center justify-center text-[15px] leading-[20px] text-textSecondary bg-panelAlt rounded-[10px] border border-dashed border-border">
            Create cards on this board to plot your burndown curve.
          </div>
        )}
      </div>

      {/* Insight Callout */}
      <div className="bg-panel border border-border rounded-[14px] p-4 md:p-5 flex items-start gap-3.5 shadow-soft">
        <div className="w-10 h-10 rounded-[10px] bg-accentTint text-accent flex items-center justify-center shrink-0">
          <Sparkles size={18} />
        </div>
        <div>
          <div className="text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-accent mb-1">
            Pulse Delivery Insight
          </div>
          <p className="text-[15px] leading-[20px] text-textPrimary">
            {statusConfig.insight}
          </p>
        </div>
      </div>
    </div>
  );
}
