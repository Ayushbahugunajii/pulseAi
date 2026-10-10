import { useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CalendarDays } from 'lucide-react';
import { usePulseStore } from '@/store/usePulseStore';
import { cx, fmtDate, isOverdue } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';

export default function WorkloadView({ board, cards }) {
  const { workspaceMembers, fetchWorkspaceMembers } = usePulseStore();

  useEffect(() => {
    fetchWorkspaceMembers();
  }, []);

  const memberData = workspaceMembers.map((u) => {
    const memberCards = cards.filter((c) => c.assignees.some((a) => a.id === u.id));
    const done = memberCards.filter((c) => board.lists.find((l) => l.id === c.list_id)?.name === 'Done').length;
    const inProgress = memberCards.length - done;
    const pct = Math.min(memberCards.length * 22, 100);
    return { user: u, total: memberCards.length, done, inProgress, pct, cards: memberCards };
  });
  const chartData = memberData.map((m) => ({ name: m.user.name.split(' ')[0], Done: m.done, 'In Progress': m.inProgress }));

  if (workspaceMembers.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-5 md:p-7 max-w-5xl w-full mx-auto animate-fade-in-up">
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-1">Workload</h2>
          <p className="text-sm text-textSecondary">A live view of active cards across your team.</p>
        </div>
        <div className="bg-panel border border-border rounded-xl p-8 text-center text-textSecondary text-sm">
          No team members yet. Invite people from Settings → Members to see their workload here.
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-7 max-w-5xl w-full mx-auto animate-fade-in-up">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Workload</h2>
        <p className="text-sm text-textSecondary">A live view of active cards across your team.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {memberData.map((m) => (
          <div key={m.user.id} className="bg-panel border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Avatar user={m.user} />
              <div className="text-sm font-semibold truncate">{m.user.name.split(' ')[0]}</div>
            </div>
            <div className="text-2xl font-bold">{m.total}</div>
            <div className="text-xs text-textSecondary mt-0.5">
              {m.total === 0 ? 'No cards' : m.total === 1 ? '1 card' : `${m.total} cards`}
            </div>
            <div className="flex gap-1 mt-2">
              <span className="text-[10px] bg-success/20 text-success px-1.5 py-0.5 rounded-full">{m.done} done</span>
              <span className="text-[10px] bg-accent/30 text-textPrimary px-1.5 py-0.5 rounded-full">{m.inProgress} active</span>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-panel border border-border rounded-xl p-5 mb-6">
        <h3 className="font-bold mb-4">Cards per person</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barSize={50}>
              <CartesianGrid stroke="#CFDBD5" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="Done" stackId="a" fill="#8FA898" radius={[0, 0, 0, 0]} />
              <Bar dataKey="In Progress" stackId="a" fill="#F5CB5C" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="space-y-3">
        {memberData.map((m) => (
          <div key={m.user.id} className="bg-panel border border-border rounded-xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <Avatar user={m.user} />
              <div className="flex-1">
                <div className="text-sm font-semibold">{m.user.name}</div>
                <div className="text-xs text-textSecondary">{m.total} cards assigned</div>
              </div>
            </div>
            <div className="h-2.5 bg-nested rounded-full overflow-hidden mb-3">
              <div
                className={cx('h-full rounded-full transition-all', m.pct > 85 ? 'bg-danger' : m.pct > 60 ? 'bg-accent' : 'bg-success')}
                style={{ width: `${m.pct || 4}%` }}
              />
            </div>
            {m.cards.length > 0 ? (
              <div className="space-y-1.5">
                {m.cards.map((c) => {
                  const listName = board.lists.find((l) => l.id === c.list_id)?.name;
                  return (
                    <div key={c.id} className="flex items-center justify-between text-xs bg-panelAlt rounded-lg px-3 py-2">
                      <span className="font-medium">{c.title}</span>
                      <span className="text-textSecondary">
                        {listName}
                        {c.due_date && (
                          <span className={cx('ml-2', isOverdue(c.due_date) ? 'text-danger' : 'text-textSecondary')}>
                            <CalendarDays size={11} className="inline mr-0.5" />
                            {fmtDate(c.due_date)}
                          </span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-textSecondary italic">No cards assigned</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}