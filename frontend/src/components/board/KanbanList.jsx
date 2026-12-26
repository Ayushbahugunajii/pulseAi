import { useState, useEffect, useRef } from "react";
import { useDroppable } from "@dnd-kit/core";
import { MoreHorizontal, Plus, Trash2 } from "lucide-react";
import { cx, toTitleCase } from "@/lib/utils";
import { usePulseStore } from "@/store/usePulseStore";
import Button from "@/components/ui/Button";
import KanbanCard from "@/components/board/KanbanCard";
import AiSuggestInput from "@/components/ui/AiSuggestInput";

export default function KanbanList({ list, boardId, onCard }) {
  const { addCard, deleteList } = usePulseStore();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef(null);
  const { setNodeRef, isOver } = useDroppable({ id: list.id });

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handlePointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setConfirmDelete(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setConfirmDelete(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <section
      ref={setNodeRef}
      data-tour="list"
      className={cx(
        "w-[calc(100vw-2rem)] max-w-[320px] sm:w-72 shrink-0 snap-center sm:snap-align-none bg-panelAlt border border-border rounded-[14px] p-3 flex flex-col max-h-full hig-transition",
        isOver && "ring-2 ring-accent border-accent",
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-2.5 shrink-0 relative">
        <div className="flex items-center gap-2 min-w-0 pl-1">
          <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary truncate">
            {list.name}
          </h3>
          <span className="text-[12px] leading-[16px] font-semibold text-textSecondary bg-panel border border-border rounded-full px-2 py-0.5 shrink-0">
            {list.cards.length}
          </span>
        </div>
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            aria-label={`List actions for ${list.name}`}
            onClick={() => {
              setMenuOpen(!menuOpen);
              setConfirmDelete(false);
            }}
            className="w-11 h-11 -mr-1.5 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-nested hig-transition cursor-pointer shrink-0"
          >
            <MoreHorizontal size={17} />
          </button>

          {menuOpen && (
            <div className="absolute top-11 right-0 bg-panel border border-border shadow-glass rounded-[14px] z-30 w-52 p-1.5 animate-fade-in">
            {confirmDelete ? (
              <div className="p-2.5 bg-panel rounded-[10px]">
                <p className="text-[13px] leading-[18px] text-textPrimary font-medium mb-3">
                  Delete this list and all its cards?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => deleteList(boardId, list.id)}
                    className="flex-1 min-h-[44px] text-[13px] font-semibold bg-danger text-white rounded-full px-3 hover:brightness-95 hig-transition cursor-pointer"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDelete(false);
                      setMenuOpen(false);
                    }}
                    className="flex-1 min-h-[44px] text-[13px] font-semibold bg-nested text-textPrimary rounded-full px-3 hover:bg-border hig-transition cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full min-h-[44px] flex items-center gap-2.5 px-3 text-[14px] leading-[20px] font-medium text-danger rounded-[10px] hover:bg-danger/10 hig-transition cursor-pointer"
              >
                <Trash2 size={15} />
                Delete list
              </button>
            )}
          </div>
          )}
        </div>
      </div>

      <div className="space-y-2.5 overflow-y-auto flex-1 min-h-0 pr-0.5">
        {list.cards.map((card) => (
          <KanbanCard
            key={card.id}
            card={card}
            boardId={boardId}
            onClick={() => onCard(card)}
          />
        ))}
      </div>

      {adding ? (
        <div className="mt-3 shrink-0 space-y-2">
          <AiSuggestInput
            autoFocus
            isTextarea
            rows={2}
            type="card"
            context={list.name}
            value={title}
            onChange={setTitle}
            onEnter={() => {
              if (title) {
                const formatted = toTitleCase(title);
                if (formatted) addCard(boardId, list.id, formatted);
              }
              setTitle("");
              setAdding(false);
            }}
            placeholder="Card title"
            className="w-full p-3 bg-panel border border-border rounded-[10px] text-[15px] leading-[20px]"
          />
          <div className="flex gap-2">
            <Button
              type="button"
              className="flex-1"
              onClick={() => {
                if (title) {
                  const formatted = toTitleCase(title);
                  if (formatted) addCard(boardId, list.id, formatted);
                }
                setTitle("");
                setAdding(false);
              }}
            >
              Add card
            </Button>
            <Button
              type="button"
              variant="plain"
              onClick={() => setAdding(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          data-tour="add-card"
          onClick={() => setAdding(true)}
          className="mt-2.5 shrink-0 w-full min-h-[44px] text-left text-[15px] leading-[20px] text-textSecondary hover:text-accent font-medium hover:bg-panel rounded-[10px] px-3 flex items-center gap-2 hig-transition cursor-pointer"
        >
          <Plus size={16} />
          Add a card
        </button>
      )}
    </section>
  );
}
