import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
 
} from "recharts";
import { Sparkles } from "lucide-react";


export default function BurndownView({ board, cards }) {
  const { chartData, totalScope, completed, remaining, status } =
    useMemo(() => {
      const totalScope = cards.length;
      const completed = cards.filter((c) => c.is_completed).length;
      const remaining = totalScope - completed;

      if (totalScope === 0) {
        return {
          chartData: [],
          totalScope,
          completed,
          remaining,
          status: "empty",
        };
      }

      // Start date: earliest card's created_at (fallback: board's own created_at, fallback: today)
      const createdDates = cards
        .map((c) => c.created_at && new Date(c.created_at))
        .filter(Boolean);
      const start = createdDates.length
        ? new Date(Math.min(...createdDates.map((d) => d.getTime())))
        : board.created_at
          ? new Date(board.created_at)
          : new Date();

      const today = new Date();
      // Give the chart at least a 6-day span so a same-day board still shows a line
      const end =
        today.getTime() > start.getTime()
          ? today
          : new Date(start.getTime() + 6 * 86400000);

      const totalDays = Math.max(Math.round((end - start) / 86400000), 1);
      const pointCount = Math.min(totalDays + 1, 8); // cap at 8 points so the chart stays readable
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

        return { name: fmt(pointDate), ideal, actual };
      });

      const last = data[data.length - 1];
      const status =
        last.actual > last.ideal
          ? "behind"
          : last.actual < last.ideal
            ? "ahead"
            : "onTrack";

      return { chartData: data, totalScope, completed, remaining, status };
    }, [cards, board]);

  const insightText = {
    behind: `Your team is tracking behind the ideal pace. ${remaining} task${remaining === 1 ? "" : "s"} remain — consider prioritizing them this week.`,
    ahead: `Great pace! Your team is ahead of the ideal line, with only ${remaining} task${remaining === 1 ? "" : "s"} left.`,
    onTrack: `Your team is right on track with the ideal pace. ${remaining} task${remaining === 1 ? "" : "s"} remaining.`,
    empty: "Add some cards to this board to start tracking progress here.",
  }[status];

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-7 max-w-5xl w-full mx-auto animate-fade-in-up">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Burndown</h2>
        <p className="text-sm text-textSecondary">
          A clear signal for planning and momentum.
        </p>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-panel border border-border rounded-xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-textSecondary mb-2">
            Total scope
          </div>
          <div className="text-2xl font-bold">{totalScope} tasks</div>
        </div>
        <div className="bg-panel border border-border rounded-xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-textSecondary mb-2">
            Completed
          </div>
          <div className="text-2xl font-bold text-success">{completed}</div>
        </div>
        <div className="bg-panel border border-border rounded-xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-textSecondary mb-2">
            Remaining
          </div>
          <div className="text-2xl font-bold text-accent">{remaining}</div>
        </div>
      </div>
      <div className="bg-panel border border-border rounded-xl p-5 mb-6">
        <h3 className="font-bold mb-4">Burndown chart</h3>
        {chartData.length === 0 ? (
          <div className="h-72 flex items-center justify-center text-sm text-textSecondary">
            No cards yet — add some to see the burndown here.
          </div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="#CFDBD5" strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="ideal"
                  stroke="#8FA898"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Ideal"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="#F5CB5C"
                  strokeWidth={3}
                  name="Actual"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="flex items-center gap-4 mt-3 text-xs text-textSecondary">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-success inline-block" />
            Ideal burndown
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-accent inline-block" />
            Actual progress
          </span>
        </div>
      </div>
      <div className="bg-accent/15 border-l-2 border-accent rounded-r-lg p-4 text-sm">
        <div className="font-bold flex items-center gap-2">
          <Sparkles size={15} />
          AI Insight
        </div>
        <p className="text-xs mt-1 text-textSecondary">{insightText}</p>
      </div>
    </div>
  );
}
