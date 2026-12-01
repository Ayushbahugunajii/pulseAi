import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CalendarDays, MessageSquare, CheckSquare, Check } from "lucide-react";
import { cx, fmtDate, isOverdue } from "@/lib/utils";
import { AvatarStack } from "@/components/ui/Avatar";
import { usePulseStore } from "@/store/usePulseStore";

export default function KanbanCard({
  card,
  boardId,
  onClick,
  isOverlay = false,
}) {
  const { toggleCardComplete, user } = usePulseStore();
  const {
    attributes,
    listeners,
    setNodeRef: setDragNodeRef,
    transform,
    isDragging,
  } = useDraggable({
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
  const style =
    transform && !isOverlay
      ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
      : undefined;
  const done = (card.checklist || []).filter((c) => c.done).length;

  const isAssignee = (card.assignees || []).some((a) => a.id === user?.id);

  return (
    <article
    data-tour="card"
      ref={setNodeRef}
      style={style}
      {...(isOverlay ? {} : listeners)}
      {...attributes}
      onClick={isOverlay ? undefined : onClick}
      className={cx(
        "kanban-card group relative bg-panel rounded-lg border border-border p-3 shadow-soft overflow-hidden",
        isOverlay
          ? "cursor-grabbing rotate-2 shadow-large ring-2 ring-accent"
          : "cursor-grab hover:shadow-medium",
        isDragging && !isOverlay && "opacity-30",
        isOver && !isOverlay && "ring-2 ring-accent/50",
        card.is_completed && "opacity-60",
      )}
    >
      <div className="flex items-start gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (!isOverlay && isAssignee) {
              toggleCardComplete(boardId, card.id, !card.is_completed);
            }
          }}
          disabled={!isAssignee}
          title={
            !isAssignee
              ? "Only assigned members can mark this complete"
              : undefined
          }
          className={cx(
            "mt-0.5 w-4 h-4 rounded border shrink-0 flex items-center justify-center transition-all duration-300 ease-out",
            !isAssignee && "cursor-not-allowed",
            card.is_completed
              ? "opacity-100 max-w-[16px] ml-0 bg-success border-success scale-100"
              : cx(
                  isAssignee
                    ? "border-textSecondary/40 hover:border-success"
                    : "border-textSecondary/20",
                  "scale-90",
                  isOverlay
                    ? "opacity-0 max-w-0 ml-0 -translate-x-2"
                    : "opacity-0 max-w-0 ml-0 -translate-x-2 group-hover:opacity-100 group-hover:max-w-[16px] group-hover:ml-0 group-hover:translate-x-0 group-hover:scale-100",
                ),
          )}
        >
          {card.is_completed && (
            <Check
              size={11}
              className="text-white animate-check-pop"
              strokeWidth={3}
            />
          )}
        </button>
        <h4
          className={cx(
            "text-sm font-semibold leading-snug transition-all duration-200 ease-out flex-1",
            card.is_completed && "line-through text-textSecondary",
          )}
        >
          {card.title}
        </h4>
      </div>
      {card.labels.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {card.labels.map((l) => (
            <span
              key={l.id}
              className="text-[10px] font-semibold bg-accent/45 px-2 py-0.5 rounded-full"
            >
              {l.label}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-3 mt-3 text-[11px] text-textSecondary">
        {card.due_date && (
          <span
            className={cx(
              "flex items-center gap-1",
              isOverdue(card.due_date) && "text-danger",
            )}
          >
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
