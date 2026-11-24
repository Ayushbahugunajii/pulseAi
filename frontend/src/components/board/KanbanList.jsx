import { useState } from "react";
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
  const { setNodeRef, isOver } = useDroppable({ id: list.id });

  return (
    <section
      ref={setNodeRef}
      data-tour="list"
      className={cx(
        "w-72 shrink-0 bg-panelAlt rounded-xl p-3 flex flex-col max-h-full",
        isOver && "ring-2 ring-accent",
      )}
    >
      <div className="flex items-center justify-between mb-3 shrink-0 relative">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-sm">{list.name}</h3>
          <span className="text-xs bg-nested rounded-full px-2 py-0.5">
            {list.cards.length}
          </span>
        </div>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-1 rounded hover:bg-nested"
        >
          <MoreHorizontal size={16} className="text-textSecondary" />
        </button>
        {menuOpen && (
          <div className="absolute top-7 right-0 bg-panel border border-border rounded-lg shadow-large z-10 w-44">
            {confirmDelete ? (
              <div className="p-3">
                <p className="text-xs mb-2">
                  Delete this list and all its cards?
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => deleteList(boardId, list.id)}
                    className="flex-1 text-xs bg-danger text-white rounded px-2 py-1"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => {
                      setConfirmDelete(false);
                      setMenuOpen(false);
                    }}
                    className="flex-1 text-xs bg-nested rounded px-2 py-1"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-danger hover:bg-nested"
              >
                <Trash2 size={13} />
                Delete list
              </button>
            )}
          </div>
        )}
      </div>
      <div className="space-y-2 overflow-y-auto flex-1 min-h-0">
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
        <div className="mt-3 shrink-0">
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
            className="w-full p-2 bg-panel border border-border rounded-lg text-sm"
          />
          <div className="flex gap-2 mt-2">
            <Button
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
            <Button variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <button
        data-tour="add-card"
          onClick={() => setAdding(true)}
          className="mt-3 shrink-0 w-full text-left text-sm text-textSecondary font-medium hover:bg-nested rounded-lg px-2 py-2 flex items-center gap-2"
        >
          <Plus size={15} />
          Add a card
        </button>
      )}
    </section>
  );
}
