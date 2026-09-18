import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CalendarDays, MessageSquare, CheckSquare } from 'lucide-react';
import { cx, fmtDate, isOverdue } from '@/lib/utils';
import { AvatarStack } from '@/components/ui/Avatar';

export default function KanbanCard({ card, onClick, isOverlay = false }) {
  const { attributes, listeners, setNodeRef: setDragNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
    disabled: isOverlay,
  });
  const { setNodeRef: setDropNodeRef, isOver } = useDroppable({
    id: `drop-${card.id}`,
    disabled: isOverlay,
  });
  const setNodeRef = (node) => {
    setDragNodeRef(node);
    setDropNodeRef(node);
  };
  const style = transform && !isOverlay ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;
  const done = card.checklist.filter((c) => c.done).length;

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...(isOverlay ? {} : listeners)}
      {...attributes}
      onClick={isOverlay ? undefined : onClick}
      className={cx(
        'kanban-card bg-panel rounded-lg border border-border p-3 shadow-soft',
        isOverlay ? 'cursor-grabbing rotate-2 shadow-large ring-2 ring-accent' : 'cursor-grab hover:shadow-medium',
        isDragging && !isOverlay && 'opacity-30',
        isOver && !isOverlay && 'ring-2 ring-accent/50'
      )}
    >
      <h4 className="text-sm font-semibold leading-snug">{card.title}</h4>
      {card.labels.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {card.labels.map((l) => (
            <span key={l} className="text-[10px] font-semibold bg-accent/45 px-2 py-0.5 rounded-full">
              {l}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-3 mt-3 text-[11px] text-textSecondary">
        {card.due_date && (
          <span className={cx('flex items-center gap-1', isOverdue(card.due_date) && 'text-danger')}>
            <CalendarDays size={13} />
            {fmtDate(card.due_date)}
          </span>
        )}
        {card.comments.length > 0 && (
          <span className="flex items-center gap-1">
            <MessageSquare size={13} />
            {card.comments.length}
          </span>
        )}
        {card.checklist.length > 0 && (
          <span className="flex items-center gap-1">
            <CheckSquare size={13} />
            {done}/{card.checklist.length}
          </span>
        )}
        <div className="ml-auto">
          <AvatarStack people={card.assignees} max={2} />
        </div>
      </div>
    </article>
  );
}
