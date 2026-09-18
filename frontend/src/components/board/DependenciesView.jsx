import { CalendarDays, Layers, Target, TrendingUp } from 'lucide-react';
import { cx, fmtDate, isOverdue } from '@/lib/utils';
import { AvatarStack } from '@/components/ui/Avatar';

export default function DependenciesView({ board, cards }) {
  const buildChain = () => cards.slice(0, 6).map((c, i) => ({ card: c, dependsOn: i > 0 ? cards[i - 1] : null, index: i }));
  const chain = buildChain();

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-7 max-w-5xl w-full mx-auto animate-fade-in-up">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Dependencies</h2>
        <p className="text-sm text-textSecondary">Map the work that needs to happen in sequence.</p>
      </div>
      {chain.length === 0 ? (
        <div className="bg-panel border border-border rounded-xl p-8 text-center text-textSecondary text-sm">
          No cards on this board yet.
        </div>
      ) : (
        <>
          <div className="bg-panel border border-border rounded-xl p-5 mb-6">
            <div className="space-y-1">
              {chain.map((item, i) => (
                <div key={item.card.id}>
                  <div className="flex items-center gap-3 p-3 bg-panelAlt rounded-lg">
                    <div className={cx('w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0', i === 0 ? 'bg-success text-white' : 'bg-accent text-textPrimary')}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{item.card.title}</div>
                      <div className="text-xs text-textSecondary mt-0.5 flex items-center gap-2">
                        <span>{board.lists.find((l) => l.id === item.card.list_id)?.name}</span>
                        {item.card.assignees.length > 0 && (
                          <>
                            <span>·</span>
                            <AvatarStack people={item.card.assignees} max={2} />
                          </>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0">
                      {item.card.due_date && (
                        <span className={cx('text-xs', isOverdue(item.card.due_date) ? 'text-danger' : 'text-textSecondary')}>
                          <CalendarDays size={12} className="inline mr-0.5" />
                          {fmtDate(item.card.due_date)}
                        </span>
                      )}
                    </div>
                  </div>
                  {i < chain.length - 1 && (
                    <div className="flex justify-center py-1">
                      <div className="w-px h-4 bg-border" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {[
              <>
                <Layers size={18} className="text-accent mb-2" />
                <div className="text-sm font-semibold">Sequential chain</div>
                <div className="text-xs text-textSecondary mt-1">{chain.length} tasks linked in order</div>
              </>,
              <>
                <Target size={18} className="text-success mb-2" />
                <div className="text-sm font-semibold">Critical path</div>
                <div className="text-xs text-textSecondary mt-1">Each task blocks the next</div>
              </>,
              <>
                <TrendingUp size={18} className="text-accent mb-2" />
                <div className="text-sm font-semibold">Bottleneck risk</div>
                <div className="text-xs text-textSecondary mt-1">{cards.filter((c) => isOverdue(c.due_date)).length} overdue tasks</div>
              </>,
            ].map((content, i) => (
              <div key={i} className="bg-panel border border-border rounded-xl p-4">
                {content}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
