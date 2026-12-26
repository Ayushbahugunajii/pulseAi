import { useDraggable, useDroppable } from "@dnd-kit/core";
import { MessageSquare, CheckSquare, Check } from "lucide-react";
import { cx, isOverdue } from "@/lib/utils";
import { AvatarStack } from "@/components/ui/Avatar";
import { usePulseStore } from "@/store/usePulseStore";

function parseCardDueBadge(dueDate) {
  if (!dueDate) return null;
  let d;
  if (typeof dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dueDate.trim())) {
    const [y, m, day] = dueDate.trim().split("-").map(Number);
    d = new Date(y, m - 1, day);
  } else {
    d = new Date(dueDate);
  }
  if (Number.isNaN(d.getTime())) return null;
  return {
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: d.getDate(),
  };
}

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
        "kanban-card group relative bg-panel rounded-[14px] border border-border p-3.5 shadow-soft overflow-hidden",
        isOverlay
          ? "cursor-grabbing rotate-1 shadow-medium ring-2 ring-accent"
          : "cursor-grab hover:shadow-medium",
        isDragging && !isOverlay && "opacity-35",
        isOver && !isOverlay && "ring-2 ring-accent/50",
        card.is_completed && "opacity-65",
      )}
    >
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!isOverlay && isAssignee) {
              toggleCardComplete(boardId, card.id, !card.is_completed);
            }
          }}
          disabled={!isAssignee}
          aria-label={
            card.is_completed ? "Mark card incomplete" : "Mark card complete"
          }
          title={
            !isAssignee
              ? "Only assigned members can mark this complete"
              : undefined
          }
          className={cx(
            "mt-0.5 w-5 h-5 rounded-[6px] border shrink-0 flex items-center justify-center hig-transition",
            !isAssignee && "cursor-not-allowed",
            card.is_completed
              ? "opacity-100 bg-success border-success text-white"
              : cx(
                  isAssignee
                    ? "border-textSecondary/50 hover:border-success"
                    : "border-border",
                  isOverlay
                    ? "opacity-0 w-0 border-0 overflow-hidden"
                    : "opacity-100 sm:opacity-75 group-hover:opacity-100",
                ),
          )}
        >
          {card.is_completed && (
            <Check
              size={12}
              className="animate-check-pop"
              strokeWidth={3}
            />
          )}
        </button>
        <h4
          className={cx(
            "text-[15px] leading-[20px] font-semibold text-textPrimary flex-1 min-w-0 break-words",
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
              className="text-[12px] leading-[16px] font-medium bg-accentTint text-accent px-2.5 py-0.5 rounded-full"
            >
              {l.label}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 mt-3 text-[12px] leading-[16px] text-textSecondary">
        {(() => {
          const dueBadge = parseCardDueBadge(card.due_date);
          if (!dueBadge) return null;
          const overdue = isOverdue(card.due_date) && !card.is_completed;
          return (
            <span
              className={cx(
                "inline-flex items-center gap-1.5 rounded-[8px] border pl-0.5 pr-2 py-0.5 text-[11px] leading-[14px] font-semibold shrink-0",
                overdue
                  ? "border-danger/35 bg-danger/10 text-danger"
                  : "border-border bg-panelAlt text-textPrimary",
              )}
              title={`Due ${dueBadge.month} ${dueBadge.day}`}
            >
              <span
                className={cx(
                  "px-1.5 py-0.5 rounded-[5px] text-[9px] leading-[12px] font-bold uppercase tracking-wider",
                  overdue ? "bg-danger text-white" : "bg-black text-white",
                )}
              >
                {dueBadge.month}
              </span>
              <span className="font-bold">{dueBadge.day}</span>
            </span>
          );
        })()}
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
