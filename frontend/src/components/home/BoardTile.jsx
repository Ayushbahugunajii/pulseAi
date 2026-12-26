import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MoreHorizontal, Trash2 } from "lucide-react";
import { users } from "@/lib/mockData";
import { usePulseStore } from "@/store/usePulseStore";
import { AvatarStack } from "@/components/ui/Avatar";

export default function BoardTile({ board }) {
  const { deleteBoard } = usePulseStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef(null);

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

  const lists = board.lists || [];
  const listCount = lists.length || board.list_count || 0;
  const count = lists.length
    ? lists.reduce((a, l) => a + (l.cards?.length || 0), 0)
    : board.card_count || 0;

  return (
    <div className="relative w-full min-w-0 bg-panel rounded-[14px] border border-border shadow-soft hover:shadow-medium hig-transition group">
      <Link to={`/board/${board.id}`} className="block w-full min-w-0 rounded-[14px] overflow-hidden">
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: board.color || "var(--pulse-accent)" }}
        />
        <div className="p-3.5 sm:p-4 pr-12 min-w-0">
          <div className="flex justify-between items-start">
            <div className="min-w-0">
              <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary group-hover:text-accent hig-transition truncate">
                {board.name}
              </h3>
              <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
                Updated recently
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between mt-6 text-[13px] leading-[18px] text-textSecondary">
            <span>
              {listCount} {listCount === 1 ? "list" : "lists"} · {count}{" "}
              {count === 1 ? "card" : "cards"}
            </span>
            <AvatarStack people={users} />
          </div>
        </div>
      </Link>

      <div ref={menuRef} className="absolute top-3 right-2">
        <button
          type="button"
          aria-label={`Board options for ${board.name}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setMenuOpen(!menuOpen);
            setConfirmDelete(false);
          }}
          className="w-11 h-11 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-nested hig-transition cursor-pointer"
        >
          <MoreHorizontal size={18} />
        </button>

        {menuOpen && (
          <div
            onClick={(e) => e.preventDefault()}
            className="absolute top-11 right-0 bg-panel border border-border shadow-glass rounded-[14px] z-30 w-48 p-1.5 animate-fade-in"
          >
          {confirmDelete ? (
            <div className="p-2.5 bg-panel rounded-[10px]">
              <p className="text-[13px] leading-[18px] text-textPrimary font-medium mb-3">
                Delete this board?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    deleteBoard(board.id);
                  }}
                  className="flex-1 min-h-[44px] text-[13px] font-semibold bg-danger text-white rounded-full px-3 hover:brightness-95 hig-transition cursor-pointer"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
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
              onClick={(e) => {
                e.preventDefault();
                setConfirmDelete(true);
              }}
              className="w-full min-h-[44px] flex items-center gap-2.5 px-3 text-[14px] leading-[20px] font-medium text-danger rounded-[10px] hover:bg-danger/10 hig-transition cursor-pointer"
            >
              <Trash2 size={15} />
              Delete board
            </button>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
