import { useMemo, useState, useEffect, useRef } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { toTitleCase, cx } from "@/lib/utils";
import Modal from "@/components/ui/Modal";
import { Avatar, AvatarStack } from "@/components/ui/Avatar";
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
  CalendarDays,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import AppLayout from "@/components/layout/AppLayout";
import Button from "@/components/ui/Button";
import Toast from "@/components/ui/Toast";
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
    openCalendarModal,
  } = usePulseStore();

  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const colorPickerRef = useRef(null);

  useEffect(() => {
    if (!colorPickerOpen) return undefined;
    const handlePointerDown = (e) => {
      if (
        colorPickerRef.current &&
        !colorPickerRef.current.contains(e.target)
      ) {
        setColorPickerOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setColorPickerOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [colorPickerOpen]);
  const FREE_COLORS = ["#1D1D1F", "#1B7A37", "#B25000", "#7C3AED", "#52525B"];
  const PREMIUM_COLORS = [
    "#1D1D1F", "#1B7A37", "#B25000", "#7C3AED", "#52525B",
    "#D70015", "#F5CB5C", "#000000", "#8FA898", "#EC4899",
    "#A2845E", "#3F3F46", "#BF5AF2", "#FF6482", "#30D158",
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
    const promptText = (
      typeof customPrompt === "string" ? customPrompt : command
    ).trim();
    if (!promptText || aiPlanning || !board) return;

    setAiPlanning(true);
    try {
      const res = await api.aiPlanBoardUpdate({
        boardId: board.id,
        prompt: promptText,
      });

      if (!res.actions || res.actions.length === 0) {
        setToast(
          res.summary || "Pulse found no actionable changes for this command.",
        );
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
    if (!selectedActions || selectedActions.length === 0 || aiApplying || !board)
      return;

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
      setToast(
        `Applied ${selectedActions.length} change${selectedActions.length === 1 ? "" : "s"} to "${board.name}"!`,
      );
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
        <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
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
      <main className="flex-1 flex flex-col min-h-0 overflow-x-hidden">
        {/* Floating Board Toolbar (Liquid Glass) */}
        <div className="px-2 pt-2 lg:px-3 shrink-0 space-y-2 z-20">
          <div className="liquid-glass rounded-[14px] px-2.5 sm:px-4 py-2 flex flex-wrap gap-2 items-center">
            <Link
              to="/"
              aria-label="Back to overview"
              className="w-11 h-11 rounded-full flex items-center justify-center bg-btnBg text-btnFg border border-black/15 dark:border-white/20 hover:opacity-90 hig-transition shrink-0"
            >
              <ChevronLeft size={20} />
            </Link>

            <div ref={colorPickerRef} className="relative flex items-center gap-1 min-w-0 flex-1 sm:flex-initial">
              <button
                type="button"
                onClick={() => setColorPickerOpen(!colorPickerOpen)}
                className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center hover:bg-nested hig-transition cursor-pointer shrink-0"
                title="Change board colour"
                aria-label="Change board colour"
              >
                <span
                  className="w-5 h-5 rounded-full border border-black/15 shadow-soft"
                  style={{
                    backgroundColor: board.color || "var(--pulse-accent)",
                  }}
                />
              </button>

              {colorPickerOpen && (
                <div
                  className="absolute left-0 top-12 z-30 p-3.5 bg-panel border border-border shadow-glass rounded-[14px] w-60 animate-fade-in"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="text-[12px] leading-[16px] font-semibold text-textSecondary mb-2.5 flex items-center justify-between">
                    <span>Board Colour</span>
                    {!plan?.is_premium && (
                      <span className="text-accent">5 Presets</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2.5">
                    {(plan?.is_premium ? PREMIUM_COLORS : FREE_COLORS).map(
                      (c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Color ${c}`}
                          onClick={() => {
                            updateBoard(board.id, { color: c });
                            setColorPickerOpen(false);
                          }}
                          className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer"
                        >
                          <span
                            className="w-6 h-6 rounded-full border border-black/15 hover:scale-110 hig-transition"
                            style={{ backgroundColor: c }}
                          />
                        </button>
                      ),
                    )}
                  </div>
                  {plan?.is_premium ? (
                    <div className="pt-2.5 border-t border-border flex items-center gap-2">
                      <span className="text-[13px] leading-[18px] text-textSecondary">
                        Custom:
                      </span>
                      <input
                        type="color"
                        value={board.color || "#1D1D1F"}
                        onChange={(e) =>
                          updateBoard(board.id, { color: e.target.value })
                        }
                        className="w-9 h-9 rounded-[10px] border border-border cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={board.color || ""}
                        onChange={(e) =>
                          updateBoard(board.id, { color: e.target.value })
                        }
                        placeholder="#HEX"
                        className="w-24 min-h-[36px] text-[13px] px-2 font-mono bg-panel rounded-[10px] border border-border outline-none uppercase text-textPrimary"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setColorPickerOpen(false);
                        openUpgradeModal(
                          "Unlock full colour palette and custom hex colors with Pulse Premium.",
                        );
                      }}
                      className="w-full min-h-[44px] pt-2 border-t border-border flex items-center justify-center gap-1.5 text-[13px] leading-[18px] text-accent font-semibold hover:underline cursor-pointer"
                    >
                      <Lock size={12} />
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
                aria-label="Board title"
                className="min-h-[44px] px-2 rounded-[10px] text-[18px] sm:text-[22px] leading-[26px] sm:leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary bg-transparent outline-none w-full min-w-0 sm:min-w-[140px] max-w-[200px] sm:max-w-[260px] focus:bg-panel focus:ring-2 focus:ring-accent/30 hig-transition"
              />
            </div>

            <div className="hidden sm:block sm:flex-1" />

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="hidden xl:block mr-1">
                <AvatarStack people={workspace?.members || []} />
              </div>

              <Button
                type="button"
                variant="secondary"
                className="!px-3.5 text-[13px] leading-[18px]"
                onClick={() => openCalendarModal(board.id)}
                title="Open board calendar"
              >
                <CalendarDays size={15} />
                <span className="hidden sm:inline">Calendar</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                className="!px-3.5 text-[13px] leading-[18px]"
                onClick={handleExportCsv}
                title="Export board to CSV"
              >
                <Download size={15} />
                <span className="hidden sm:inline">Export</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                className="!px-3.5 text-[13px] leading-[18px]"
                onClick={() => setInviteOpen(true)}
              >
                <UserPlus size={15} />
                <span className="hidden sm:inline">Invite</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                className="!px-3.5 text-[13px] leading-[18px]"
                onClick={() => setAutomation(true)}
              >
                <Zap size={15} />
                <span className="hidden sm:inline">Automation</span>
              </Button>

              {plan?.is_premium ? (
                <div className="hidden md:flex min-h-[44px] items-center gap-1.5 px-3.5 rounded-full bg-accentTint text-[13px] leading-[18px] font-semibold text-accent">
                  <Crown size={14} className="shrink-0" />
                  <span>
                    Pro · {plan.plan === "yearly" ? "Yearly" : "Monthly"}
                    {plan.expires_at
                      ? `, exp ${new Date(plan.expires_at).toLocaleDateString()}`
                      : ""}
                  </span>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  className="!px-4 text-[13px] leading-[18px]"
                  onClick={() => openUpgradeModal()}
                >
                  <Crown size={14} />
                  <span>Premium</span>
                </Button>
              )}

              <button
                type="button"
                aria-label="Filter cards"
                className="w-11 h-11 rounded-full hover:bg-nested flex items-center justify-center text-textSecondary hover:text-textPrimary hig-transition cursor-pointer"
              >
                <Filter size={17} />
              </button>
            </div>
          </div>

          {/* Ask Pulse Command Bar */}
          <div className="bg-panel rounded-[14px] border border-border px-3.5 py-2.5 shadow-soft flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <div className="flex-1 relative flex items-center" data-tour="command-bar">
                {aiPlanning ? (
                  <Loader2
                    size={16}
                    className="absolute left-3.5 text-accent animate-spin pointer-events-none"
                  />
                ) : (
                  <Sparkles
                    size={16}
                    className="absolute left-3.5 text-accent pointer-events-none"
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
                  className="w-full min-h-[44px] pl-10 pr-28 sm:pr-32 bg-panelAlt border border-border rounded-[10px] text-[14px] sm:text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 disabled:opacity-75 hig-transition"
                />
                <div className="absolute right-1">
                  <Button
                    type="button"
                    variant="primary"
                    className="!min-h-[36px] !px-3.5 text-[13px] leading-[18px]"
                    onClick={() => handleRunAiCommand()}
                    disabled={aiPlanning || !command.trim()}
                  >
                    {aiPlanning ? (
                      <span className="flex items-center gap-1.5">
                        <Loader2 size={13} className="animate-spin" />
                        Planning...
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <Sparkles size={13} />
                        Ask Pulse
                      </span>
                    )}
                  </Button>
                </div>
              </div>
              <span className="text-[13px] leading-[18px] text-textSecondary hidden lg:block whitespace-nowrap">
                Press Enter to preview
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto text-[12px] leading-[16px] text-textSecondary no-scrollbar">
              <span className="shrink-0 font-medium text-textSecondary mr-1 flex items-center gap-1">
                <Sparkles size={12} className="text-accent" /> Try:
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
                  className="shrink-0 min-h-[32px] bg-panelAlt hover:bg-accentTint border border-border px-3 py-1 rounded-full text-textPrimary hover:text-accent hig-transition disabled:opacity-50 cursor-pointer"
                >
                  + {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Board Canvas or Insight Subview */}
        {view !== "board" ? (
          !plan?.is_premium &&
          ["burndown", "dependencies"].includes(view) ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-[14px] bg-accentTint border border-accent/25 flex items-center justify-center mb-4 text-accent">
                <Lock size={28} />
              </div>
              <h2 className="text-[22px] leading-[28px] font-semibold text-textPrimary mb-2 capitalize">
                {view} View is Locked
              </h2>
              <p className="text-[15px] leading-[20px] text-textSecondary max-w-md mb-6">
                Advanced visual insights like Burndown and Dependencies are
                exclusive to Pulse Premium.
              </p>
              <Button
                type="button"
                onClick={() =>
                  openUpgradeModal(
                    `Unlock ${view.charAt(0).toUpperCase() + view.slice(1)} view with Pulse Premium`,
                  )
                }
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
            <div className="flex-1 overflow-x-auto snap-x snap-mandatory sm:snap-none px-3 py-3 sm:px-5 sm:py-4 md:px-6">
              <div className="flex gap-3 sm:gap-4 items-start min-w-max h-full">
                {board.lists.map((list) => (
                  <KanbanList
                    key={list.id}
                    list={list}
                    boardId={board.id}
                    onCard={setSelected}
                  />
                ))}
                {addingList ? (
                  <div className="w-[calc(100vw-2rem)] max-w-[320px] sm:w-72 shrink-0 snap-center sm:snap-align-none bg-panelAlt border border-border rounded-[14px] p-3 shadow-soft">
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
                      className="w-full min-h-[44px] bg-panel border border-border rounded-[10px] px-3 text-[15px] leading-[20px]"
                    />
                    <div className="flex gap-2 mt-2.5">
                      <Button
                        type="button"
                        className="flex-1"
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
                        type="button"
                        variant="plain"
                        onClick={() => setAddingList(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    data-tour="add-list"
                    onClick={() => setAddingList(true)}
                    className="w-[calc(100vw-2rem)] max-w-[320px] sm:w-72 shrink-0 snap-center sm:snap-align-none min-h-[48px] bg-panel border border-dashed border-border hover:border-accent rounded-[14px] text-[15px] leading-[20px] font-semibold text-textSecondary hover:text-accent hig-transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus size={17} />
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
          <div className="p-5 space-y-4">
            <p className="text-[15px] leading-[20px] text-textSecondary">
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
                className="flex-1 min-h-[44px] px-3.5 bg-panel border border-border rounded-[10px] text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
              />
              <Button
                type="button"
                onClick={handleSearch}
                disabled={searching}
              >
                {searching ? "..." : "Search"}
              </Button>
            </div>
            {searchError && (
              <p className="text-[13px] leading-[18px] text-danger font-medium">
                {searchError}
              </p>
            )}
            {searchResult && (
              <div className="flex items-center justify-between gap-3 bg-panel border border-border rounded-[14px] p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar user={searchResult} />
                  <div className="min-w-0">
                    <div className="text-[15px] leading-[20px] font-semibold text-textPrimary truncate">
                      {searchResult.name}
                    </div>
                    <div className="text-[13px] leading-[18px] text-textSecondary truncate">
                      {searchResult.email}
                    </div>
                  </div>
                </div>
                <Button type="button" onClick={handleInviteToBoard}>
                  <UserPlus size={15} />
                  Invite
                </Button>
              </div>
            )}
            {inviteSent && (
              <p className="text-[13px] leading-[18px] text-success font-medium">
                Invite sent! They'll see it in their notifications.
              </p>
            )}
            <div className="flex justify-end pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setInviteOpen(false)}
              >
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
