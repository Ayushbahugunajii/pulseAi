import { useMemo, useState, useEffect } from "react";
import { useParams, useLocation, Link } from "react-router-dom";

import { api } from "@/lib/api";
import Modal from "@/components/ui/Modal";
import { Avatar } from "@/components/ui/Avatar";
import useAutoTour from "@/hooks/useAutoTour";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
} from "@dnd-kit/core";
import {
  ChevronLeft,
  UserPlus,
  Zap,
  Filter,
  Sparkles,
  Plus,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import AppLayout from "@/components/layout/AppLayout";
import Button from "@/components/ui/Button";
import Toast from "@/components/ui/Toast";
import { AvatarStack } from "@/components/ui/Avatar";
import KanbanList from "@/components/board/KanbanList";
import KanbanCard from "@/components/board/KanbanCard";
import BoardInsight from "@/components/board/BoardInsight";
import AutomationPanel from "@/components/board/AutomationPanel";
import CardModal from "@/components/board/CardModal";

export default function BoardView() {
  const { boardId } = useParams();
  const location = useLocation();
  const {
    boards,
    updateBoard,
    renameBoard,
    addList,
    moveCard,
    workspace,
    fetchBoardDetail,
  } = usePulseStore();

  const [selected, setSelected] = useState(null);
  const [addingList, setAddingList] = useState(false);
  const [listName, setListName] = useState("");
  const [toast, setToast] = useState("");
  const [automation, setAutomation] = useState(false);
  const [command, setCommand] = useState("");
  const [activeDragCard, setActiveDragCard] = useState(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState("");
  const [inviteSent, setInviteSent] = useState(false);
  const sendInvite = usePulseStore((s) => s.sendInvite);

  const handleSearch = async () => {
    if (!searchEmail.trim()) return;
    setSearching(true);
    setSearchError("");
    setSearchResult(null);
    try {
      const found = await api.searchUserByEmail(searchEmail.trim());
      setSearchResult(found);
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleInviteToBoard = async () => {
    if (!searchResult) return;
    const ok = await sendInvite(searchResult.id, board.id);
    if (ok) {
      setInviteSent(true);
      setSearchResult(null);
    }
  };

  const board = boards.find((b) => b.id === boardId) || boards[0];

  const view = useMemo(
    () => new URLSearchParams(location.search).get("view") || "board",
    [location.search],
  );
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  useEffect(() => {
    fetchBoardDetail(boardId);
  }, [boardId]);
useAutoTour("board", { ready: !!board, after: "home" });
  if (!board) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page text-textSecondary">
        Loading board...
      </div>
    );
  }

  const allCards = board.lists.flatMap((l) => l.cards);

  const onDragStart = (e) => {
    const card = allCards.find((c) => c.id === e.active.id);
    setActiveDragCard(card || null);
  };

  const onDragEnd = ({ active, over }) => {
    setActiveDragCard(null);
    if (!over) return;
    const overId = over.id;
    const isListDrop = board.lists.some((l) => l.id === overId);
    let to;
    let toIndex;
    if (isListDrop) {
      to = board.lists.find((l) => l.id === overId);
      toIndex = to.cards.length;
    } else {
      const cardId = overId.startsWith("drop-") ? overId.slice(5) : overId;
      to = board.lists.find((l) => l.cards.some((c) => c.id === cardId));
      if (to) toIndex = to.cards.findIndex((c) => c.id === cardId);
    }
    const from = board.lists.find((l) =>
      l.cards.some((c) => c.id === active.id),
    );
    if (from && to) {
      if (from.id === to.id) {
        const oldIndex = from.cards.findIndex((c) => c.id === active.id);
        if (oldIndex !== toIndex && oldIndex !== toIndex - 1) {
          moveCard(
            board.id,
            active.id,
            from.id,
            to.id,
            toIndex > oldIndex ? toIndex - 1 : toIndex,
          );
        }
      } else {
        moveCard(board.id, active.id, from.id, to.id, toIndex);
      }
    }
  };

  return (
    <AppLayout boardId={board.id} boardName={board.name}>
      <main className="flex-1 flex flex-col min-h-0">
        <div className="px-5 md:px-7 py-4 border-b border-border bg-panel flex flex-wrap gap-3 items-center">
          <Link to="/" className="text-textSecondary hover:text-textPrimary">
            <ChevronLeft size={19} />
          </Link>
          <input
            value={board.name}
            onChange={(e) => updateBoard(board.id, { name: e.target.value })}
            onBlur={() => renameBoard(board.id, board.name)}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            className="font-bold text-xl bg-transparent outline-none min-w-[150px]"
          />
          <div className="flex-1" />
          <AvatarStack people={workspace.members} />
          <Button variant="outline" onClick={() => setInviteOpen(true)}>
            <UserPlus size={15} />
            Invite
          </Button>
          <Button variant="outline" onClick={() => setAutomation(true)}>
            <Zap size={15} />
            Automation
          </Button>
          <button className="p-2 rounded-lg hover:bg-nested">
            <Filter size={18} />
          </button>
        </div>
        <div className="px-5 md:px-7 py-3 border-b border-border bg-panel flex items-center gap-3">
          <div className="flex-1 relative" data-tour="command-bar">
            <Sparkles
              size={16}
              className="absolute left-3 top-2.5 text-textSecondary"
            />
            <input
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && command) {
                  setToast(`Command ready: ${command}`);
                  setCommand("");
                }
              }}
              placeholder="Ask Pulse to update this board..."
              className="w-full h-9 pl-9 pr-3 bg-panelAlt border border-border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <span className="text-xs text-textSecondary hidden md:block">
            Press Enter to preview a change
          </span>
        </div>
        {view !== "board" ? (
          <BoardInsight view={view} board={board} onCard={setSelected} />
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          >
            <div className="flex-1 overflow-x-auto p-5 md:p-7">
              <div className="flex gap-4 items-start min-w-max">
                {board.lists.map((list) => (
                  <KanbanList
                    key={list.id}
                    list={list}
                    boardId={board.id}
                    onCard={setSelected}
                  />
                ))}
                {addingList ? (
                  <div className="w-72 bg-panelAlt rounded-xl p-3">
                    <input
                      autoFocus
                      value={listName}
                      onChange={(e) => setListName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && listName) {
                          addList(board.id, listName);
                          setListName("");
                          setAddingList(false);
                        }
                      }}
                      placeholder="List name"
                      className="w-full h-9 bg-panel border border-border rounded-lg px-3 text-sm"
                    />
                    <div className="flex gap-2 mt-2">
                      <Button
                        onClick={() => {
                          if (listName) addList(board.id, listName);
                          setListName("");
                          setAddingList(false);
                        }}
                      >
                        Add list
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setAddingList(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    data-tour="add-list"
                    onClick={() => setAddingList(true)}
                    className="w-72 shrink-0 h-11 border border-dashed border-textSecondary/40 rounded-xl text-sm font-semibold text-textSecondary hover:bg-panel hover:border-textSecondary flex items-center justify-center gap-2"
                  >
                    <Plus size={16} />
                    Add another list
                  </button>
                )}
              </div>
            </div>
            <DragOverlay>
              {activeDragCard ? (
                <KanbanCard card={activeDragCard} isOverlay />
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </main>
      {selected && (
        <CardModal
          board={board}
          card={selected}
          onClose={() => setSelected(null)}
        />
      )}
      {automation && (
        <AutomationPanel
          onClose={() => setAutomation(false)}
          data-tour="automation"
        />
      )}
      {inviteOpen && (
        <Modal
          title={`Invite to "${board.name}"`}
          onClose={() => {
            setInviteOpen(false);
            setSearchEmail("");
            setSearchResult(null);
            setSearchError("");
            setInviteSent(false);
          }}
        >
          <div className="p-5">
            <p className="text-sm text-textSecondary mb-3">
              Search by the email they used to sign up. They'll get access to
              just this board.
            </p>
            <div className="flex gap-2">
              <input
                autoFocus
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="teammate@company.com"
                className="flex-1 h-10 px-3 bg-panelAlt border border-border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent"
              />
              <Button onClick={handleSearch} disabled={searching}>
                {searching ? "..." : "Search"}
              </Button>
            </div>
            {searchError && (
              <p className="text-xs text-danger mt-3">{searchError}</p>
            )}
            {searchResult && (
              <div className="mt-4 flex items-center justify-between bg-panelAlt rounded-lg p-3">
                <div className="flex items-center gap-3">
                  <Avatar user={searchResult} />
                  <div>
                    <div className="text-sm font-semibold">
                      {searchResult.name}
                    </div>
                    <div className="text-xs text-textSecondary">
                      {searchResult.email}
                    </div>
                  </div>
                </div>
                <Button onClick={handleInviteToBoard}>
                  <UserPlus size={14} />
                  Invite
                </Button>
              </div>
            )}
            {inviteSent && (
              <p className="text-xs text-success mt-3">
                Invite sent! They'll see it in their notifications.
              </p>
            )}
            <div className="flex justify-end gap-2 mt-5">
              <Button variant="outline" onClick={() => setInviteOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {toast && <Toast text={toast} onClose={() => setToast("")} />}
    </AppLayout>
  );
}
