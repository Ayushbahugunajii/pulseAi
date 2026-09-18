import { cx, fmtDate, isOverdue } from '@/lib/utils';
import { AvatarStack } from '@/components/ui/Avatar';

export default function TimelineView({ board, cards }) {
  const datedCards = cards.filter((c) => c.due_date).sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const today = new Date('2026-09-09');
  const range = datedCards.length > 0
    ? { start: new Date(datedCards[0].due_date), end: new Date(datedCards[datedCards.length - 1].due_date) }
    : { start: today, end: today };
  const span = Math.max((range.end - range.start) / (1000 * 60 * 60 * 24), 1);

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-7 max-w-5xl w-full mx-auto animate-fade-in-up">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Timeline</h2>
        <p className="text-sm text-textSecondary">Track due dates and plan ahead with a clear schedule.</p>
      </div>
      {datedCards.length === 0 ? (
        <div className="bg-panel border border-border rounded-xl p-8 text-center text-textSecondary text-sm">
          No cards with due dates yet. Add due dates to cards to see them here.
        </div>
      ) : (
        <>
          <div className="bg-panel border border-border rounded-xl p-5 mb-6">
            <div className="flex items-center justify-between mb-4 text-xs text-textSecondary">
              <span>{fmtDate(range.start)}</span>
              <span className="font-semibold text-textPrimary">
                Today: {months[today.getMonth()]} {today.getDate()}
              </span>
              <span>{fmtDate(range.end)}</span>
            </div>
            <div className="relative h-1 bg-nested rounded-full mb-6">
              <div className="absolute top-0 h-1 bg-accent rounded-full" style={{ left: 0, right: 0 }} />
              <div
                className="absolute -top-1 w-3 h-3 rounded-full bg-danger border-2 border-panel"
                style={{ left: `${Math.max(0, Math.min(((today - range.start) / (1000 * 60 * 60 * 24)) / span * 100, 100))}%` }}
              />
            </div>
          </div>
          <div className="space-y-3">
            {datedCards.map((c) => {
              const listName = board.lists.find((l) => l.id === c.list_id)?.name;
              const daysUntil = Math.ceil((new Date(c.due_date) - today) / (1000 * 60 * 60 * 24));
              const overdue = isOverdue(c.due_date);
              return (
                <div key={c.id} className="bg-panel border border-border rounded-xl p-4 flex items-center gap-4">
                  <div className={cx('w-12 h-12 rounded-lg flex flex-col items-center justify-center shrink-0', overdue ? 'bg-danger/15' : 'bg-accent/15')}>
                    <span className="text-[10px] font-bold uppercase text-textSecondary">{months[new Date(c.due_date).getMonth()]}</span>
                    <span className="text-lg font-bold leading-none">{new Date(c.due_date).getDate()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{c.title}</div>
                    <div className="text-xs text-textSecondary mt-0.5 flex items-center gap-2">
                      <span>{listName}</span>
                      <span>·</span>
                      <AvatarStack people={c.assignees} max={2} />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={cx('text-xs font-semibold px-2 py-1 rounded-full', overdue ? 'bg-danger/15 text-danger' : daysUntil <= 3 ? 'bg-accent/30' : 'bg-success/15 text-success')}>
                      {overdue ? `${Math.abs(daysUntil)}d overdue` : daysUntil === 0 ? 'Due today' : daysUntil === 1 ? '1 day left' : `${daysUntil} days left`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
