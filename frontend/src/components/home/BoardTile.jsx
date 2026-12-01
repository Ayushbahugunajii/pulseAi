import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MoreHorizontal, Trash2 } from 'lucide-react';
import { users } from '@/lib/mockData';
import { usePulseStore } from '@/store/usePulseStore';
import { AvatarStack } from '@/components/ui/Avatar';

export default function BoardTile({ board }) {
  const { deleteBoard } = usePulseStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const lists = board.lists || [];
  const listCount = lists.length || board.list_count || 0;
  const count = lists.length
    ? lists.reduce((a, l) => a + (l.cards?.length || 0), 0)
    : board.card_count || 0;

  return (
    <div className="relative bg-panel rounded-xl border border-border shadow-soft hover:shadow-medium transition-all overflow-hidden group">
      <Link to={`/board/${board.id}`} className="block">
        <div className="h-2" style={{ backgroundColor: board.color }} />
        <div className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold group-hover:underline">{board.name}</h3>
              <p className="text-xs text-textSecondary mt-1">Updated recently</p>
            </div>
          </div>
          <div className="flex items-center justify-between mt-6 text-xs text-textSecondary">
            <span>
              {listCount} lists · {count} cards
            </span>
            <AvatarStack people={users} />
          </div>
        </div>
      </Link>
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setMenuOpen(!menuOpen);
        }}
        className="absolute top-4 right-4 p-1 rounded hover:bg-nested"
      >
        <MoreHorizontal size={17} className="text-textSecondary" />
      </button>
      {menuOpen && (
        <div
          onClick={(e) => e.preventDefault()}
          className="absolute top-11 right-4 bg-panel border border-border rounded-lg shadow-large z-10 w-40"
        >
          {confirmDelete ? (
            <div className="p-3">
              <p className="text-xs mb-2">Delete this board?</p>
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    deleteBoard(board.id);
                  }}
                  className="flex-1 text-xs bg-danger text-white rounded px-2 py-1"
                >
                  Delete
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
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
              onClick={(e) => {
                e.preventDefault();
                setConfirmDelete(true);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-danger hover:bg-nested"
            >
              <Trash2 size={13} />
              Delete board
            </button>
          )}
        </div>
      )}
    </div>
  );
}