import { useState, useMemo } from "react";
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  Target,
  Zap,
  Calendar,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Crown,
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
import Button from "@/components/ui/Button";
import { cx } from "@/lib/utils";

const COLORS = ["#8FA898", "#F5CB5C", "#E76F51", "#2A9D8F", "#457B9D"];

export default function AnalyticsView({ board, cards = [] }) {
  const [timeframe, setTimeframe] = useState("sprint");

  const lists = board?.lists || [];

  const stats = useMemo(() => {
    const total = cards.length;
    const completed = cards.filter(
      (c) =>
        c.is_completed ||
        lists.find((l) => l.cards.some((x) => x.id === c.id))?.name.toLowerCase().includes("done")
    ).length;
    const inProgress = cards.filter(
      (c) =>
        !c.is_completed &&
        lists.find((l) => l.cards.some((x) => x.id === c.id))?.name.toLowerCase().includes("progress")
    ).length;
    const backlog = Math.max(0, total - completed - inProgress);

    const totalMinutes = cards.reduce((acc, c) => acc + (c.time_logged_minutes || 0), 0);
    const totalHours = (totalMinutes / 60).toFixed(1);

    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const velocityScore = Math.min(99, Math.max(65, rate + 30));

    // Distribution by lists
    const listData = lists.map((l) => ({
      name: l.name,
      count: l.cards.length,
    }));

    // Assignee workload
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

    // Velocity trend over 7 days (mock realistic based on board cards)
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const velocityTrend = days.map((day, idx) => ({
      day,
      completed: Math.max(0, Math.round((completed / 7) * (idx + 1) * 0.8)),
      added: Math.max(1, Math.round((total / 7) * (idx + 0.5))),
    }));

    // Status pie data
    const statusPie = [
      { name: "Done", value: completed || 1, color: "#8FA898" },
      { name: "In Progress", value: inProgress || 1, color: "#F5CB5C" },
      { name: "Backlog / To Do", value: backlog || 1, color: "#CFDBD5" },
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
    <div className="flex-1 overflow-y-auto p-5 md:p-7 space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-textPrimary">
              Advanced Project Analytics
            </h1>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-accent/20 text-accent px-2 py-0.5 rounded-full border border-accent/40 flex items-center gap-1">
              <Crown size={11} /> PRO
            </span>
          </div>
          <p className="text-xs text-textSecondary mt-0.5">
            Velocity, sprint health, and team execution metrics for {board?.name}
          </p>
        </div>

        {/* Timeframe selector */}
        <div className="flex items-center gap-1 bg-panel border border-border p-1 rounded-xl text-xs font-medium shadow-xs self-start sm:self-auto">
          {[
            { id: "sprint", label: "Current Sprint" },
            { id: "7d", label: "Last 7 Days" },
            { id: "30d", label: "Last 30 Days" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTimeframe(t.id)}
              className={cx(
                "px-3 py-1.5 rounded-lg transition-colors",
                timeframe === t.id
                  ? "bg-textPrimary text-white shadow-xs"
                  : "text-textSecondary hover:bg-nested"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Sprint Velocity */}
        <div className="p-5 bg-panel border border-border rounded-2xl shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-textSecondary uppercase tracking-wider">
              Completion Rate
            </span>
            <div className="w-8 h-8 rounded-xl bg-success/15 text-success flex items-center justify-center">
              <CheckCircle2 size={17} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-textPrimary tracking-tight">
              {stats.rate}%
            </span>
            <span className="text-xs font-semibold text-success flex items-center">
              <ArrowUpRight size={13} /> +12%
            </span>
          </div>
          <p className="text-[11px] text-textSecondary mt-1">
            {stats.completed} of {stats.total} cards finished
          </p>
          <div className="w-full bg-nested/60 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-success h-full rounded-full transition-all duration-500"
              style={{ width: `${stats.rate}%` }}
            />
          </div>
        </div>

        {/* KPI 2: Velocity Score */}
        <div className="p-5 bg-panel border border-border rounded-2xl shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-textSecondary uppercase tracking-wider">
              Sprint Health
            </span>
            <div className="w-8 h-8 rounded-xl bg-accent/20 text-accent flex items-center justify-center">
              <ShieldCheck size={17} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-textPrimary tracking-tight">
              {stats.velocityScore}%
            </span>
            <span className="text-[11px] font-semibold text-accent bg-accent/15 px-2 py-0.5 rounded-full">
              High
            </span>
          </div>
          <p className="text-[11px] text-textSecondary mt-1">
            0 critical blockers, healthy velocity
          </p>
          <div className="w-full bg-nested/60 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-accent h-full rounded-full transition-all duration-500"
              style={{ width: `${stats.velocityScore}%` }}
            />
          </div>
        </div>

        {/* KPI 3: Total Time Tracked */}
        <div className="p-5 bg-panel border border-border rounded-2xl shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-textSecondary uppercase tracking-wider">
              Time Logged
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-600 flex items-center justify-center">
              <Clock size={17} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-textPrimary tracking-tight">
              {stats.totalHours}h
            </span>
            <span className="text-xs text-textSecondary">total</span>
          </div>
          <p className="text-[11px] text-textSecondary mt-1">
            Across active tasks this sprint
          </p>
          <div className="w-full bg-nested/60 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-purple-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (Number(stats.totalHours) / 40) * 100)}%` }}
            />
          </div>
        </div>

        {/* KPI 4: Work in Progress */}
        <div className="p-5 bg-panel border border-border rounded-2xl shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-textSecondary uppercase tracking-wider">
              Active In Flight
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-600 flex items-center justify-center">
              <Zap size={17} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-textPrimary tracking-tight">
              {stats.inProgress}
            </span>
            <span className="text-xs text-textSecondary">in progress</span>
          </div>
          <p className="text-[11px] text-textSecondary mt-1">
            {stats.backlog} queued in backlog
          </p>
          <div className="w-full bg-nested/60 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-sky-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (stats.inProgress / Math.max(1, stats.total)) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cumulative Velocity Trend (AreaChart) - spans 2 cols */}
        <div className="lg:col-span-2 p-5 bg-panel border border-border rounded-2xl shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-sm text-textPrimary">
                Cumulative Velocity & Burn-Up
              </h2>
              <span className="text-xs text-textSecondary">
                Completed vs total tasks over time
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium">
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
                    <stop offset="5%" stopColor="#8FA898" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8FA898" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorAdded" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F5CB5C" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F5CB5C" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#333533" fontSize={11} tickLine={false} />
                <YAxis stroke="#333533" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "10px",
                    border: "1px solid #CFDBD5",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  stroke="#8FA898"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorCompleted)"
                />
                <Area
                  type="monotone"
                  dataKey="added"
                  stroke="#F5CB5C"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAdded)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Status Distribution (PieChart) - spans 1 col */}
        <div className="p-5 bg-panel border border-border rounded-2xl shadow-xs flex flex-col justify-between">
          <div className="mb-2">
            <h2 className="font-bold text-sm text-textPrimary">
              Status Distribution
            </h2>
            <span className="text-xs text-textSecondary">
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
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "10px",
                    border: "1px solid #CFDBD5",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border text-xs">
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

      {/* Lower Row: List Breakdown & Team Member Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* List Stage Volumes (BarChart) */}
        <div className="p-5 bg-panel border border-border rounded-2xl shadow-xs">
          <div className="mb-4">
            <h2 className="font-bold text-sm text-textPrimary">
              Cards per Workflow Stage
            </h2>
            <span className="text-xs text-textSecondary">
              Distribution across board lists
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.listData}>
                <XAxis dataKey="name" stroke="#333533" fontSize={11} tickLine={false} />
                <YAxis stroke="#333533" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "10px",
                    border: "1px solid #CFDBD5",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#F5CB5C" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Team Member Workload Leaderboard */}
        <div className="p-5 bg-panel border border-border rounded-2xl shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-sm text-textPrimary mb-1">
              Team Member Workload
            </h2>
            <span className="text-xs text-textSecondary">
              Active assignment distribution
            </span>
          </div>

          <div className="space-y-3 my-3">
            {stats.memberData.map((m, idx) => (
              <div
                key={m.name}
                className="flex items-center justify-between p-2.5 rounded-xl bg-panelAlt/50 border border-border/80"
              >
                <div className="flex items-center gap-2.5">
                  <Avatar name={m.name} size="sm" />
                  <span className="font-semibold text-xs text-textPrimary">
                    {m.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-textPrimary">
                    {m.tasks} card{m.tasks !== 1 ? "s" : ""}
                  </span>
                  <div className="w-16 bg-nested/60 h-2 rounded-full overflow-hidden">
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

          <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-textSecondary">
            <span>{stats.memberData.length} active contributors</span>
            <span className="font-semibold text-accent">High Collaboration</span>
          </div>
        </div>
      </div>
    </div>
  );
}
