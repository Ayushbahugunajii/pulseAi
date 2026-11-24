import { useMemo, useState, useEffect } from "react";
import { useParams, useLocation, Link } from "react-router-dom";

import { api } from "@/lib/api";
import { toTitleCase } from "@/lib/utils";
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
  Loader2,
  Download,
  Crown,
  Lock,
  Palette,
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
import BoardAiPreviewModal from "@/components/board/BoardAiPreviewModal";
import AiSuggestInput from "@/components/ui/AiSuggestInput";
import { Lottie } from "lottie-react";
import loadingAnimation from "@/assets/animation/loadingbar.json";
import TypewriterPulse from "@/components/ui/TypewriterPulse";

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
    setBoardFull,
    plan,
    openUpgradeModal,
  } = usePulseStore();

  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [customHex, setCustomHex] = useState("");
  const FREE_COLORS = ["#F5CB5C", "#8FB8A8", "#E9A6A6", "#9DB4E0", "#C7B8E8"];
  const PREMIUM_COLORS = [
    "#F5CB5C", "#8FB8A8", "#E9A6A6", "#9DB4E0", "#C7B8E8",
    "#E76F51", "#2A9D8F", "#264653", "#E63946", "#457B9D",
    "#6D597A", "#355070", "#588157", "#3D5A80", "#EE6C4D",
  ];

  const handleExportCsv = async () => {
    if (!plan?.is_premium) {
      openUpgradeModal(
        "Exporting boards to CSV is a Premium feature. Upgrade to export your boards.",
      );
      return;
    }
    try {
      await api.exportBoardCsv(board.id, board.name);
      setToast(`Exported "${board.name}" to CSV!`);
    } catch (err) {
      if (err.code === "PLAN_LIMIT") {
        openUpgradeModal(err.message);
      } else {
        setToast(err.message || "Failed to export CSV");
      }
    }
  };

  const [selected, setSelected] = useState(null);
  const [addingList, setAddingList] = useState(false);
  const [listName, setListName] = useState("");
  const [toast, setToast] = useState("");
  const [automation, setAutomation] = useState(false);
  const [command, setCommand] = useState("");
  const [aiPlanning, setAiPlanning] = useState(false);
  const [aiPlan, setAiPlan] = useState(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiApplying, setAiApplying] = useState(false);
  const [activeDragCard, setActiveDragCard] = useState(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState("");
  const [inviteSent, setInviteSent] = useState(false);
  const sendInvite = usePulseStore((s) => s.sendInvite);

  const handleRunAiCommand = async (customPrompt) => {
    const promptText = (typeof customPrompt === "string" ? customPrompt : command).trim();
    if (!promptText || aiPlanning || !board) return;

    setAiPlanning(true);
    try {
      const res = await api.aiPlanBoardUpdate({
        boardId: board.id,
        prompt: promptText,
      });

      if (!res.actions || res.actions.length === 0) {
        setToast(res.summary || "Pulse found no actionable changes for this command.");
      } else {
        setAiPlan(res);
        setAiModalOpen(true);
      }
    } catch (err) {
      console.error("AI command planning failed:", err);
      setToast(err.message || "Failed to generate AI plan");
    } finally {
      setAiPlanning(false);
    }
  };

  const handleApplyAiPlan = async (selectedActions) => {
    if (!selectedActions || selectedActions.length === 0 || aiApplying || !board) return;

    setAiApplying(true);
    try {
      const res = await api.aiApplyBoardUpdate({
        boardId: board.id,
        actions: selectedActions,
      });

      if (res.board && setBoardFull) {
        setBoardFull(res.board);
      } else {
        fetchBoardDetail(board.id);
      }

      setAiModalOpen(false);
      setCommand("");
      setToast(`Applied ${selectedActions.length} change${selectedActions.length === 1 ? "" : "s"} to "${board.name}"!`);
    } catch (err) {
      console.error("AI apply changes failed:", err);
      setToast(err.message || "Failed to apply changes");
    } finally {
      setAiApplying(false);
    }
  };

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
      <div className="min-h-screen flex flex-col items-center justify-center bg-page select-none">
        <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
          <Lottie
            src={loadingAnimation || "/animation/loadingbar.json"}
            autoplay
            loop
            className="w-full h-full relative z-10"
            style={{ width: "100%", height: "100%" }}
          />
        </div>
        <TypewriterPulse className="mt-2" />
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
          <div className="relative flex items-center gap-2">
            <button
              onClick={() => setColorPickerOpen(!colorPickerOpen)}
              className="w-5 h-5 rounded-full border border-black/10 shrink-0 hover:scale-110 transition-transform shadow-sm"
              style={{ backgroundColor: board.color || "#F5CB5C" }}
              title="Change board colour"
            />
            {colorPickerOpen && (
              <div
                className="absolute left-0 top-8 z-30 p-3 bg-panel rounded-xl shadow-large border border-border w-56"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-[11px] font-semibold text-textSecondary mb-2 flex items-center justify-between">
                  <span>Board Colour</span>
                  {!plan?.is_premium && (
                    <span className="text-[10px] text-accent">5 Presets</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(plan?.is_premium ? PREMIUM_COLORS : FREE_COLORS).map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        updateBoard(board.id, { color: c });
                        setColorPickerOpen(false);
                      }}
                      className="w-6 h-6 rounded-full border border-black/10 hover:scale-110 transition-transform"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                {plan?.is_premium ? (
                  <div className="pt-2 border-t border-border flex items-center gap-2">
                    <span className="text-xs text-textSecondary">Custom:</span>
                    <input
                      type="color"
                      value={board.color || "#F5CB5C"}
                      onChange={(e) => updateBoard(board.id, { color: e.target.value })}
                      className="w-7 h-7 rounded border border-border cursor-pointer bg-transparent"
                    />
                    <input
                      type="text"
                      value={board.color || ""}
                      onChange={(e) => updateBoard(board.id, { color: e.target.value })}
                      placeholder="#HEX"
                      className="w-20 h-7 text-xs px-1.5 font-mono bg-nested rounded border border-border outline-none uppercase"
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setColorPickerOpen(false);
                      openUpgradeModal(
                        "Unlock full colour palette and custom hex colors with Pulse Premium.",
                      );
                    }}
                    className="w-full pt-2 border-t border-border flex items-center justify-center gap-1.5 text-[11px] text-accent font-semibold hover:underline"
                  >
                    <Lock size={11} />
                    Custom hex & more colours
                  </button>
                )}
              </div>
            )}
            <input
              value={board.name}
              onChange={(e) => updateBoard(board.id, { name: e.target.value })}
              onBlur={() => {
                const formatted = toTitleCase(board.name);
                if (formatted) {
                  updateBoard(board.id, { name: formatted });
                  renameBoard(board.id, formatted);
                } else {
                  renameBoard(board.id, board.name);
                }
              }}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className="font-bold text-xl bg-transparent outline-none min-w-[150px]"
            />
          </div>
          <div className="flex-1" />
          <AvatarStack people={workspace?.members || []} />
          <Button variant="outline" onClick={handleExportCsv} title="Export board to CSV">
            <Download size={15} />
            Export
          </Button>
          <Button variant="outline" onClick={() => setInviteOpen(true)}>
            <UserPlus size={15} />
            Invite
          </Button>
          <Button variant="outline" onClick={() => setAutomation(true)}>
            <Zap size={15} />
            Automation
          </Button>
          {/* Premium Button / Badge next to Invite and Automation */}
          {plan?.is_premium ? (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent/15 border border-accent/30 text-xs font-semibold text-accent">
              <Crown size={14} className="shrink-0" />
              <span>
                Premium - {plan.plan === "yearly" ? "Yearly" : "Monthly"}
                {plan.expires_at ? `, expires ${new Date(plan.expires_at).toLocaleDateString()}` : ""}
              </span>
            </div>
          ) : (
            <Button
              variant="outline"
              onClick={() => openUpgradeModal()}
              className="!border-accent/40 !bg-accent/10 !text-accent hover:!bg-accent/20"
            >
              <Crown size={15} />
              Premium
            </Button>
          )}
          <button className="p-2 rounded-lg hover:bg-nested">
            <Filter size={18} />
          </button>
        </div>
        <div className="px-5 md:px-7 py-2.5 border-b border-border bg-panel flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative" data-tour="command-bar">
              {aiPlanning ? (
                <Loader2
                  size={16}
                  className="absolute left-3 top-2.5 text-accent animate-spin"
                />
              ) : (
                <Sparkles
                  size={16}
                  className="absolute left-3 top-2.5 text-accent"
                />
              )}
              <input
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !aiPlanning) {
                    handleRunAiCommand();
                  }
                }}
                disabled={aiPlanning}
                placeholder={
                  aiPlanning
                    ? "Pulse is planning board updates..."
                    : "Ask Pulse to update this board..."
                }
                className="w-full h-9 pl-9 pr-28 bg-panelAlt border border-border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent disabled:opacity-75 transition-colors"
              />
              <div className="absolute right-1.5 top-1.5 flex items-center">
                <Button
                  size="sm"
                  variant="primary"
                  className="!h-6 !px-2.5 !text-xs font-medium"
                  onClick={() => handleRunAiCommand()}
                  disabled={aiPlanning || !command.trim()}
                >
                  {aiPlanning ? (
                    <span className="flex items-center gap-1">
                      <Loader2 size={12} className="animate-spin" />
                      Planning...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Sparkles size={12} />
                      Ask Pulse
                    </span>
                  )}
                </Button>
              </div>
            </div>
            <span className="text-xs text-textSecondary hidden lg:block whitespace-nowrap">
              Press Enter to preview a change
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] text-textSecondary py-0.5 no-scrollbar">
            <span className="shrink-0 font-medium text-textSecondary/70 mr-1 flex items-center gap-1">
              <Sparkles size={11} className="text-accent" /> Try:
            </span>
            {[
              "Add a QA list with 2 testing cards",
              "Add 3 sprint starter tasks to the first list",
              "Move completed cards to Done",
              "Add a Code Review stage",
            ].map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setCommand(suggestion);
                  handleRunAiCommand(suggestion);
                }}
                disabled={aiPlanning}
                className="shrink-0 bg-panelAlt hover:bg-nested border border-border/80 px-2.5 py-0.5 rounded-full text-textSecondary hover:text-textPrimary transition-colors disabled:opacity-50"
              >
                + {suggestion}
              </button>
            ))}
          </div>
        </div>
        {view !== "board" ? (
          !plan?.is_premium &&
          ["burndown", "dependencies"].includes(view) ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-panelAlt/30">
              <div className="w-16 h-16 rounded-2xl bg-accent/15 border border-accent/30 flex items-center justify-center mb-4 text-accent shadow-sm">
                <Lock size={30} />
              </div>
              <h2 className="text-2xl font-bold mb-2 capitalize">
                {view} View is Locked
              </h2>
              <p className="text-sm text-textSecondary max-w-md mb-6 leading-relaxed">
                Advanced visual insights like Burndown and Dependencies
                are exclusive to Pulse Premium.
              </p>
              <Button
                onClick={() =>
                  openUpgradeModal(
                    `Unlock ${view.charAt(0).toUpperCase() + view.slice(1)} view with Pulse Premium`,
                  )
                }
                className="flex items-center gap-2"
              >
                <Crown size={16} />
                Upgrade to Premium
              </Button>
            </div>
          ) : (
            <BoardInsight view={view} board={board} onCard={setSelected} />
          )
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
                    <AiSuggestInput
                      autoFocus
                      type="list"
                      context={board.name}
                      value={listName}
                      onChange={setListName}
                      onEnter={() => {
                        if (listName) {
                          const formatted = toTitleCase(listName);
                          if (formatted) addList(board.id, formatted);
                        }
                        setListName("");
                        setAddingList(false);
                      }}
                      placeholder="List name (e.g. In Progress)"
                      className="w-full h-9 bg-panel border border-border rounded-lg px-3 text-sm"
                    />
                    <div className="flex gap-2 mt-2">
                      <Button
                        onClick={() => {
                          if (listName) {
                            const formatted = toTitleCase(listName);
                            if (formatted) addList(board.id, formatted);
                          }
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
      {aiModalOpen && aiPlan && (
        <BoardAiPreviewModal
          open={aiModalOpen}
          onClose={() => setAiModalOpen(false)}
          prompt={aiPlan.prompt || command}
          summary={aiPlan.summary}
          actions={aiPlan.actions}
          onApply={handleApplyAiPlan}
          applying={aiApplying}
        />
      )}
      {toast && <Toast text={toast} onClose={() => setToast("")} />}
    </AppLayout>
  );
}
