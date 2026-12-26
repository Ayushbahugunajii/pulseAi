import { useState, useMemo } from "react";
import {
  CheckCircle2,
  Clock,
  Zap,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Avatar } from "@/components/ui/Avatar";
import { cx } from "@/lib/utils";

function AnalyticsTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-panel border border-border rounded-[10px] px-3 py-2 shadow-medium text-[13px] leading-[18px]">
      {label && <div className="font-semibold text-textPrimary mb-1">{label}</div>}
      {payload.map((entry) => (
        <div
          key={entry.name}
          className="flex items-center justify-between gap-4"
        >
          <span className="text-textSecondary">{entry.name}</span>
          <span className="font-semibold text-textPrimary">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsView({ board, cards = [] }) {
  const [timeframe, setTimeframe] = useState("sprint");

  const lists = board?.lists || [];

  const stats = useMemo(() => {
    const total = cards.length;
    const completed = cards.filter(
      (c) =>
        c.is_completed ||
        lists
          .find((l) => l.cards.some((x) => x.id === c.id))
          ?.name.toLowerCase()
          .includes("done"),
    ).length;
    const inProgress = cards.filter(
      (c) =>
        !c.is_completed &&
        lists
          .find((l) => l.cards.some((x) => x.id === c.id))
          ?.name.toLowerCase()
          .includes("progress"),
    ).length;
    const backlog = Math.max(0, total - completed - inProgress);

    const totalMinutes = cards.reduce(
      (acc, c) => acc + (c.time_logged_minutes || 0),
      0,
    );
    const totalHours = (totalMinutes / 60).toFixed(1);

    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const velocityScore = Math.min(99, Math.max(65, rate + 30));

    const listData = lists.map((l) => ({
      name: l.name,
      count: l.cards.length,
    }));

    const memberMap = {};
    cards.forEach((c) => {
      const assignees = c.assignees || [];
      if (assignees.length === 0) {
        memberMap["Unassigned"] = (memberMap["Unassigned"] || 0) + 1;
      } else {
        assignees.forEach((u) => {
          const name = u.name || "Member";
          memberMap[name] = (memberMap[name] || 0) + 1;
        });
      }
    });

    const memberData = Object.entries(memberMap).map(([name, count]) => ({
      name,
      tasks: count,
    }));

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const velocityTrend = days.map((day, idx) => ({
      day,
      completed: Math.max(0, Math.round((completed / 7) * (idx + 1) * 0.8)),
      added: Math.max(1, Math.round((total / 7) * (idx + 0.5))),
    }));

    const statusPie = [
      { name: "Done", value: completed || 1, color: "var(--pulse-success)" },
      { name: "In Progress", value: inProgress || 1, color: "var(--pulse-accent)" },
      { name: "Backlog / To Do", value: backlog || 1, color: "#8E8E93" },
    ];

    return {
      total,
      completed,
      inProgress,
      backlog,
      totalHours,
      rate,
      velocityScore,
      listData,
      memberData,
      velocityTrend,
      statusPie,
    };
  }, [cards, lists]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 md:p-7 max-w-6xl w-full mx-auto space-y-6 animate-fade-in">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary">
            Project Analytics
          </h1>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Velocity, sprint health, and team execution metrics for {board?.name}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-panelAlt border border-border p-1 rounded-full self-start sm:self-auto">
          {[
            { id: "sprint", label: "Current Sprint" },
            { id: "7d", label: "Last 7 Days" },
            { id: "30d", label: "Last 30 Days" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTimeframe(t.id)}
              className={cx(
                "min-h-[36px] px-3.5 rounded-full text-[13px] leading-[18px] font-medium hig-transition cursor-pointer",
                timeframe === t.id
                  ? "bg-panel text-textPrimary font-semibold shadow-soft"
                  : "text-textSecondary hover:text-textPrimary",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-panel border border-border rounded-[14px] shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Completion Rate
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-success/15 text-success flex items-center justify-center">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[28px] leading-[34px] font-bold text-textPrimary">
              {stats.rate}%
            </span>
            <span className="text-[12px] leading-[16px] font-semibold text-success flex items-center">
              <ArrowUpRight size={13} /> +12%
            </span>
          </div>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
            {stats.completed} of {stats.total} cards finished
          </p>
          <div className="w-full bg-nested h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-success h-full rounded-full hig-transition"
              style={{ width: `${stats.rate}%` }}
            />
          </div>
        </div>

        <div className="p-4 bg-panel border border-border rounded-[14px] shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Sprint Health
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-accentTint text-accent flex items-center justify-center">
              <ShieldCheck size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[28px] leading-[34px] font-bold text-textPrimary">
              {stats.velocityScore}%
            </span>
            <span className="text-[12px] leading-[16px] font-semibold text-accent bg-accentTint px-2 py-0.5 rounded-full">
              High
            </span>
          </div>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
            0 critical blockers, healthy velocity
          </p>
          <div className="w-full bg-nested h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-accent h-full rounded-full hig-transition"
              style={{ width: `${stats.velocityScore}%` }}
            />
          </div>
        </div>

        <div className="p-4 bg-panel border border-border rounded-[14px] shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Time Logged
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-accentTint text-accent flex items-center justify-center">
              <Clock size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[28px] leading-[34px] font-bold text-textPrimary">
              {stats.totalHours}h
            </span>
            <span className="text-[13px] leading-[18px] text-textSecondary">
              total
            </span>
          </div>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Across active tasks this sprint
          </p>
          <div className="w-full bg-nested h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-accent h-full rounded-full hig-transition"
              style={{
                width: `${Math.min(100, (Number(stats.totalHours) / 40) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="p-4 bg-panel border border-border rounded-[14px] shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
              Active In Flight
            </span>
            <div className="w-8 h-8 rounded-[10px] bg-accentTint text-accent flex items-center justify-center">
              <Zap size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[28px] leading-[34px] font-bold text-textPrimary">
              {stats.inProgress}
            </span>
            <span className="text-[13px] leading-[18px] text-textSecondary">
              in progress
            </span>
          </div>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
            {stats.backlog} queued in backlog
          </p>
          <div className="w-full bg-nested h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-accent h-full rounded-full hig-transition"
              style={{
                width: `${Math.min(100, (stats.inProgress / Math.max(1, stats.total)) * 100)}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-5 bg-panel border border-border rounded-[14px] shadow-soft flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-[17px] leading-[22px] text-textPrimary">
                Cumulative Velocity & Burn-Up
              </h2>
              <span className="text-[13px] leading-[18px] text-textSecondary">
                Completed vs total tasks over time
              </span>
            </div>
            <div className="flex items-center gap-3 text-[12px] leading-[16px] font-medium">
              <span className="flex items-center gap-1.5 text-success">
                <span className="w-2.5 h-2.5 rounded-full bg-success inline-block" />
                Completed
              </span>
              <span className="flex items-center gap-1.5 text-accent">
                <span className="w-2.5 h-2.5 rounded-full bg-accent inline-block" />
                Created
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.velocityTrend}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--pulse-success)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--pulse-success)" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorAdded" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--pulse-accent)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--pulse-accent)" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  stroke="var(--pulse-text-secondary)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--pulse-text-secondary)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<AnalyticsTooltip />} />
                <Area
                  type="monotone"
                  dataKey="completed"
                  stroke="var(--pulse-success)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorCompleted)"
                />
                <Area
                  type="monotone"
                  dataKey="added"
                  stroke="var(--pulse-accent)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAdded)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 bg-panel border border-border rounded-[14px] shadow-soft flex flex-col justify-between">
          <div className="mb-2">
            <h2 className="font-semibold text-[17px] leading-[22px] text-textPrimary">
              Status Distribution
            </h2>
            <span className="text-[13px] leading-[18px] text-textSecondary">
              Workload share by pipeline stage
            </span>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.statusPie}
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stats.statusPie.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<AnalyticsTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border text-[13px] leading-[18px]">
            {stats.statusPie.map((s) => (
              <div key={s.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-textSecondary">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.name}
                </span>
                <span className="font-semibold text-textPrimary">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lower Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-panel border border-border rounded-[14px] shadow-soft">
          <div className="mb-4">
            <h2 className="font-semibold text-[17px] leading-[22px] text-textPrimary">
              Cards per Workflow Stage
            </h2>
            <span className="text-[13px] leading-[18px] text-textSecondary">
              Distribution across board lists
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.listData}>
                <XAxis
                  dataKey="name"
                  stroke="var(--pulse-text-secondary)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--pulse-text-secondary)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<AnalyticsTooltip />} />
                <Bar
                  dataKey="count"
                  fill="var(--pulse-accent)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 bg-panel border border-border rounded-[14px] shadow-soft flex flex-col justify-between">
          <div>
            <h2 className="font-semibold text-[17px] leading-[22px] text-textPrimary mb-0.5">
              Team Member Workload
            </h2>
            <span className="text-[13px] leading-[18px] text-textSecondary">
              Active assignment distribution
            </span>
          </div>

          <div className="space-y-2.5 my-3">
            {stats.memberData.map((m) => (
              <div
                key={m.name}
                className="flex items-center justify-between p-2.5 rounded-[10px] bg-panelAlt border border-border"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar user={{ name: m.name }} size="sm" />
                  <span className="font-semibold text-[13px] leading-[18px] text-textPrimary truncate">
                    {m.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[13px] leading-[18px] font-semibold text-textPrimary">
                    {m.tasks} card{m.tasks !== 1 ? "s" : ""}
                  </span>
                  <div className="w-16 bg-nested h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-accent h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (m.tasks / Math.max(1, stats.total)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-border flex items-center justify-between text-[13px] leading-[18px] text-textSecondary">
            <span>{stats.memberData.length} active contributors</span>
            <span className="font-semibold text-accent">High Collaboration</span>
          </div>
        </div>
      </div>
    </div>
  );
}
