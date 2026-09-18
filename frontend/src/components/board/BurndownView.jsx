import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Sparkles } from 'lucide-react';
import { useEffect } from "react";

export default function BurndownView({ board, cards }) {
  const totalScope = cards.length + 5;
  const doneCount = cards.filter((c) => board.lists.find((l) => l.id === c.list_id)?.name === 'Done').length;
  const burndownData = [
    { name: 'Sep 1', ideal: totalScope, actual: totalScope },
    { name: 'Sep 3', ideal: Math.round(totalScope * 0.75), actual: totalScope - 1 },
    { name: 'Sep 5', ideal: Math.round(totalScope * 0.5), actual: Math.round(totalScope * 0.65) },
    { name: 'Sep 7', ideal: Math.round(totalScope * 0.25), actual: Math.round(totalScope * 0.4) },
    { name: 'Sep 9', ideal: 0, actual: doneCount > 0 ? totalScope - doneCount : totalScope - 2 },
  ];
  const completed = doneCount;
  const remaining = cards.length - completed;

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-7 max-w-5xl w-full mx-auto animate-fade-in-up">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Burndown</h2>
        <p className="text-sm text-textSecondary">A clear signal for planning and momentum.</p>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-panel border border-border rounded-xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-textSecondary mb-2">Total scope</div>
          <div className="text-2xl font-bold">{totalScope} tasks</div>
        </div>
        <div className="bg-panel border border-border rounded-xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-textSecondary mb-2">Completed</div>
          <div className="text-2xl font-bold text-success">{completed}</div>
        </div>
        <div className="bg-panel border border-border rounded-xl p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-textSecondary mb-2">Remaining</div>
          <div className="text-2xl font-bold text-accent">{remaining}</div>
        </div>
      </div>
      <div className="bg-panel border border-border rounded-xl p-5 mb-6">
        <h3 className="font-bold mb-4">Burndown chart</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={burndownData}>
              <CartesianGrid stroke="#CFDBD5" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="ideal" stroke="#8FA898" strokeWidth={2} strokeDasharray="5 5" name="Ideal" dot={false} />
              <Line type="monotone" dataKey="actual" stroke="#F5CB5C" strokeWidth={3} name="Actual" dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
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
        <p className="text-xs mt-1 text-textSecondary">
          Your team is tracking slightly behind the ideal line. Consider prioritizing the {remaining} remaining tasks to close the gap this week.
        </p>
      </div>
    </div>
  );
}
