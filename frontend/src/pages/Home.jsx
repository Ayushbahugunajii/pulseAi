import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Sparkles,
  Plus,
  Search,
  Crown,
  Lock,
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
  Kanban,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { users, templates } from "@/lib/mockData";
import { api } from "@/lib/api";
import { makeBoardFromTemplate } from "@/lib/boardTemplates";
import AppLayout from "@/components/layout/AppLayout";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import DateCard from "@/components/home/DateCard";
import BoardTile from "@/components/home/BoardTile";
import TemplateTile from "@/components/home/TemplateTile";
import useAutoTour from "@/hooks/useAutoTour";
import AiSuggestInput from "@/components/ui/AiSuggestInput";
import { cx } from "@/lib/utils";
import { Lottie } from "lottie-react";
import loadingAnimation from "@/assets/animation/loadingbar.json";

export default function Home() {
  const {
    boards,
    user,
    addBoard,
    fetchBoards,
    weeklySummary,
    fetchWeeklySummary,
    plan,
    openUpgradeModal,
    openCalendarModal,
  } = usePulseStore();
  const [search, setSearch] = useState("");
  const [weeklyFilter, setWeeklyFilter] = useState("all");
  const weeklyScrollRef = useRef(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [template, setTemplate] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [hasTypedBoardInput, setHasTypedBoardInput] = useState(false);
  const [selectedColor, setSelectedColor] = useState("#1D1D1F");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [aiTaskPreview, setAiTaskPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [creatingPlus, setCreatingPlus] = useState(false);
  const navigate = useNavigate();
  const [confirmBoard, setConfirmBoard] = useState(null);
  const [aiError, setAiError] = useState("");
  const deleteBoard = usePulseStore((s) => s.deleteBoard);

  useEffect(() => {
    if (!template || !hasTypedBoardInput) {
      setAiTaskPreview(null);
      setPreviewLoading(false);
      return;
    }

    const nameToAnalyze = prompt.trim();
    if (nameToAnalyze.length < 3) {
      setAiTaskPreview(null);
      setPreviewLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setPreviewLoading(true);
      try {
        const res = await api.aiPreviewTaskList({ name: nameToAnalyze });
        if (res?.lists && res.lists.length > 0) {
          setAiTaskPreview(res);
        } else {
          setAiTaskPreview(null);
        }
      } catch (err) {
        console.warn("AI preview error:", err.message);
        setAiTaskPreview(null);
      } finally {
        setPreviewLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [template, prompt, hasTypedBoardInput]);

  const FREE_COLORS = ["#1D1D1F", "#1B7A37", "#B25000", "#7C3AED", "#52525B"];
  const PREMIUM_COLORS = [
    "#1D1D1F", "#1B7A37", "#B25000", "#7C3AED", "#52525B",
    "#D70015", "#F5CB5C", "#000000", "#8FA898", "#EC4899",
    "#A2845E", "#3F3F46", "#BF5AF2", "#FF6482", "#30D158",
  ];
  const pickColor = () =>
    FREE_COLORS[Math.floor(Math.random() * FREE_COLORS.length)];
  useAutoTour("home");

  async function handleDelete() {
    const target = confirmBoard;
    setConfirmBoard(null);
    try {
      await deleteBoard(target.id);
    } catch {
      alert("Could not delete board. Try again.");
    }
  }

  useEffect(() => {
    fetchBoards();
    fetchWeeklySummary();
  }, [fetchBoards, fetchWeeklySummary]);

  const dueThisWeekCount =
    weeklySummary?.dueThisWeekCount ??
    boards.reduce((a, b) => a + (Number(b.due_this_week_count) || 0), 0);
  const overdueCount =
    weeklySummary?.overdueCount ??
    boards.reduce((a, b) => a + (Number(b.overdue_count) || 0), 0);
  const completedThisWeekCount = weeklySummary?.completedThisWeekCount ?? 0;

  const filtered = boards
    .filter((b) => {
      if (!search) return true;
      const q = search.toLowerCase();
      if (b.name.toLowerCase().includes(q)) return true;
      return (b.lists || []).some(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          (l.cards || []).some((c) => c.title.toLowerCase().includes(q)),
      );
    })
    .sort((a, b) => {
      if (!search) return 0;
      const q = search.toLowerCase();
      const aStarts = a.name.toLowerCase().startsWith(q);
      const bStarts = b.name.toLowerCase().startsWith(q);
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      const aIdx = a.name.toLowerCase().indexOf(q);
      const bIdx = b.name.toLowerCase().indexOf(q);
      return aIdx - bIdx;
    });

  const generate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setAiError("");
    setStatus("Analyzing project scope...");
    const t1 = setTimeout(() => setStatus("Creating task lists..."), 2500);
    const t2 = setTimeout(() => setStatus("Adding starter tasks..."), 5000);
    try {
      const generated = await api.aiBoard({ prompt: prompt.trim() });
      const created = await addBoard({ ...generated, color: pickColor() });
      if (!created) throw new Error("Could not save the generated board");
      setAiOpen(false);
      setPrompt("");
      navigate(`/board/${created.id}`);
    } catch (err) {
      if (err.code === "PLAN_LIMIT") {
        setAiOpen(false);
        openUpgradeModal(err.message);
      } else {
        setAiError(err.message);
      }
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setLoading(false);
    }
  };

  const createTemplate = async () => {
    const localBoard = makeBoardFromTemplate(
      { ...template, color: selectedColor },
      prompt.trim() || template.name,
      users,
    );
    const created = await addBoard(localBoard);
    if (created) {
      setTemplate(null);
      setPrompt("");
      setHasTypedBoardInput(false);
      setAiTaskPreview(null);
      navigate(`/board/${created.id}`);
    }
  };

  const createWithAiPlus = async () => {
    if (!plan?.is_premium) {
      openUpgradeModal(
        "AI Pre-built Task Lists (Create+) is a Premium feature. Upgrade to Premium to instantly spin up boards packed with smart starter tasks.",
      );
      return;
    }

    setCreatingPlus(true);
    try {
      const listsToUse =
        aiTaskPreview?.lists && aiTaskPreview.lists.length > 0
          ? aiTaskPreview.lists
          : (template.lists || []).map((l) => ({ name: l, cards: [] }));

      const created = await addBoard({
        name: prompt.trim() || template.name,
        color: selectedColor,
        lists: listsToUse,
      });

      if (created) {
        setTemplate(null);
        setPrompt("");
        setHasTypedBoardInput(false);
        setAiTaskPreview(null);
        navigate(`/board/${created.id}`);
      }
    } finally {
      setCreatingPlus(false);
    }
  };

  return (
    <AppLayout>
      <main className="h-full px-4 py-6 sm:px-6 md:p-8 max-w-[1440px] w-full mx-auto overflow-y-auto overflow-x-hidden">
        {/* Hero Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="min-w-0">
            <div className="text-[13px] leading-[18px] text-textSecondary mb-1.5">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
            <h1 className="text-[28px] sm:text-[34px] leading-[34px] sm:leading-[41px] font-bold tracking-[-0.022em] text-textPrimary">
              Good morning, {user?.name?.split(" ")[0] || "Alex"}
            </h1>
            <p className="text-[15px] leading-[20px] sm:text-[17px] sm:leading-[22px] text-textSecondary mt-1">
              Here's what's moving across your workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAiOpen(true)}
              data-tour="ai-generate"
            >
              <Sparkles size={16} />
              Generate with AI
            </Button>
            <Button
              type="button"
              data-tour="new-board"
              onClick={() => {
                setPrompt("");
                setHasTypedBoardInput(false);
                setAiTaskPreview(null);
                setSelectedColor(FREE_COLORS[0]);
                setTemplate({
                  name: "New Board",
                  lists: ["To Do", "In Progress", "Done"],
                  color: FREE_COLORS[0],
                });
              }}
            >
              <Plus size={17} />
              New board
            </Button>
          </div>
        </div>

        {/* Today's Work (Left/First) & Weekly Updates (Right/Second) */}
        {(() => {
          const now = new Date();
          const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
          const todayWorkItems = (weeklySummary?.dueCards || []).filter((c) => {
            if (!c.due_date) return false;
            if (c.is_overdue) return true;
            const d = new Date(c.due_date);
            if (Number.isNaN(d.getTime())) return false;
            const dKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
            return dKey === todayKey;
          });

          const allWeeklyItems = [
            ...(weeklySummary?.dueCards || []).map((c) => ({
              ...c,
              updateType: c.is_overdue ? "overdue" : "due",
            })),
            ...(weeklySummary?.recentCompleted || []).map((c) => ({
              ...c,
              updateType: "completed",
            })),
            ...(weeklySummary?.recentCreated || []).map((c) => ({
              ...c,
              updateType: "created",
            })),
          ];

          const visibleWeeklyItems =
            weeklyFilter === "all"
              ? allWeeklyItems
              : weeklyFilter === "due"
                ? allWeeklyItems.filter(
                    (i) => i.updateType === "overdue" || i.updateType === "due",
                  )
                : weeklyFilter === "completed"
                  ? allWeeklyItems.filter((i) => i.updateType === "completed")
                  : allWeeklyItems.filter((i) => i.updateType === "created");

          const scrollWeekly = (dir) => {
            weeklyScrollRef.current?.scrollBy({
              left: dir * 310,
              behavior: "smooth",
            });
          };

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8 items-stretch">
              {/* Left Column (Mobile First): Today's Work */}
              <section className="lg:col-span-5 bg-panel rounded-[14px] border border-border p-4 md:p-5 shadow-soft flex flex-col gap-4 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[20px] sm:text-[22px] leading-[26px] sm:leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary">
                      Today's Work
                    </h2>
                    <p className="text-[13px] leading-[18px] text-textSecondary">
                      Daily priorities & schedule
                    </p>
                  </div>
                  <span className="text-[12px] leading-[16px] font-semibold px-2.5 py-1 rounded-full bg-panelAlt border border-border text-textPrimary shrink-0">
                    {todayWorkItems.length}{" "}
                    {todayWorkItems.length === 1 ? "task" : "tasks"}
                  </span>
                </div>

                <DateCard
                  onClick={() => openCalendarModal(boards[0]?.id || null)}
                />

                <div className="flex-1 min-h-0 flex flex-col">
                  <div className="text-[12px] leading-[16px] font-semibold uppercase tracking-wider text-textSecondary mb-2">
                    Due today & overdue
                  </div>
                  {todayWorkItems.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-center bg-panelAlt border border-border rounded-[12px] p-4 text-[13px] leading-[18px] text-textSecondary">
                      Nothing due today. Open Calendar to review your month or
                      plan ahead.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[210px] overflow-y-auto pr-0.5">
                      {todayWorkItems.slice(0, 5).map((item) => (
                        <Link
                          key={item.id}
                          to={`/board/${item.board_id}`}
                          className="flex items-center justify-between gap-3 p-2.5 rounded-[12px] bg-panelAlt hover:bg-nested border border-border hig-transition"
                        >
                          <div className="min-w-0">
                            <div className="text-[14px] leading-[19px] font-semibold text-textPrimary truncate">
                              {item.title}
                            </div>
                            <div className="flex items-center gap-1.5 text-[12px] leading-[16px] text-textSecondary mt-0.5">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{
                                  backgroundColor:
                                    item.board_color || "var(--pulse-accent)",
                                }}
                              />
                              <span className="truncate">
                                {item.board_name} · {item.list_name}
                              </span>
                            </div>
                          </div>
                          <span
                            className={cx(
                              "shrink-0 text-[11px] leading-[14px] font-semibold px-2 py-0.5 rounded-full",
                              item.is_overdue
                                ? "bg-danger/10 text-danger"
                                : "bg-black text-white",
                            )}
                          >
                            {item.is_overdue ? "Overdue" : "Today"}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* Right Column (Mobile Second): Weekly Updates */}
              <section className="lg:col-span-7 bg-panel rounded-[14px] border border-border p-4 md:p-5 shadow-soft flex flex-col min-w-0 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <CalendarClock size={19} className="text-accent shrink-0" />
                    <h2 className="text-[20px] sm:text-[22px] leading-[26px] sm:leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary">
                      Weekly Updates
                    </h2>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accentTint text-accent text-[12px] leading-[16px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                      Live
                    </span>
                    <span className="text-[13px] leading-[18px] text-textSecondary hidden xl:inline">
                      · {dueThisWeekCount} due · {overdueCount} overdue ·{" "}
                      {completedThisWeekCount} completed ·{" "}
                      {weeklySummary?.recentCreatedCount ?? 0} added
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1 bg-panelAlt border border-border p-1 rounded-full max-w-full overflow-x-auto no-scrollbar">
                      {[
                        { id: "all", label: `All (${allWeeklyItems.length})` },
                        {
                          id: "due",
                          label: `Due (${(weeklySummary?.dueCards || []).length})`,
                        },
                        {
                          id: "completed",
                          label: `Done (${completedThisWeekCount})`,
                        },
                        {
                          id: "created",
                          label: `Added (${weeklySummary?.recentCreatedCount ?? 0})`,
                        },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setWeeklyFilter(tab.id)}
                        className={cx(
                          "min-h-[36px] px-3 rounded-full text-[13px] leading-[18px] font-medium hig-transition whitespace-nowrap cursor-pointer",
                          weeklyFilter === tab.id
                            ? "bg-panel text-textPrimary font-semibold shadow-soft"
                            : "text-textSecondary hover:text-textPrimary",
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {visibleWeeklyItems.length > 0 && (
                    <div className="hidden sm:flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => scrollWeekly(-1)}
                        aria-label="Scroll weekly updates left"
                        className="w-11 h-11 rounded-full border border-border bg-panel hover:bg-nested flex items-center justify-center text-textPrimary hig-transition cursor-pointer"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollWeekly(1)}
                        aria-label="Scroll weekly updates right"
                        className="w-11 h-11 rounded-full border border-border bg-panel hover:bg-nested flex items-center justify-center text-textPrimary hig-transition cursor-pointer"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {visibleWeeklyItems.length === 0 ? (
                <div className="text-[13px] leading-[18px] text-textSecondary py-4 bg-panelAlt rounded-[10px] px-4 border border-border">
                  {allWeeklyItems.length === 0
                    ? "No cards due, added, or completed this week yet. Add due dates, create cards, or complete tasks on any board to see live weekly updates here."
                    : "No weekly updates match this filter."}
                </div>
              ) : (
                <div
                  ref={weeklyScrollRef}
                  className="flex gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1 no-scrollbar"
                >
                  {visibleWeeklyItems.map((c) => {
                    const isOverdueCard = c.updateType === "overdue";
                    const isDueCard = c.updateType === "due";
                    const isCompletedCard = c.updateType === "completed";

                    const badge = isOverdueCard
                      ? {
                          text: "Overdue",
                          cls: "bg-danger/10 text-danger",
                          icon: AlertTriangle,
                        }
                      : isDueCard
                        ? {
                            text: "Due This Week",
                            cls: "bg-accentTint text-accent",
                            icon: CalendarClock,
                          }
                        : isCompletedCard
                          ? {
                              text: "Completed",
                              cls: "bg-success/15 text-success",
                              icon: CheckCircle2,
                            }
                          : {
                              text: "Added This Week",
                              cls: "bg-nested text-textPrimary",
                              icon: Clock,
                            };

                    const BadgeIcon = badge.icon;
                    const dateLabel =
                      isOverdueCard || isDueCard
                        ? `Due ${new Date(c.due_date).toLocaleDateString()}`
                        : isCompletedCard && c.completed_at
                          ? `Done ${new Date(c.completed_at).toLocaleDateString()}`
                          : c.created_at
                            ? `Added ${new Date(c.created_at).toLocaleDateString()}`
                            : "This week";

                    return (
                      <Link
                        key={`${c.updateType}-${c.id}`}
                        to={`/board/${c.board_id}`}
                        className={cx(
                          "w-[255px] sm:w-[275px] shrink-0 snap-start flex flex-col justify-between gap-3 p-4 rounded-[14px] bg-panelAlt hover:bg-panel border hig-transition",
                          isOverdueCard
                            ? "border-danger/35"
                            : "border-border hover:shadow-soft",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cx(
                              "inline-flex items-center gap-1 text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full",
                              badge.cls,
                            )}
                          >
                            <BadgeIcon size={12} />
                            {badge.text}
                          </span>
                          <span className="text-[12px] leading-[16px] font-medium text-textSecondary shrink-0">
                            {dateLabel}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <div
                            className={cx(
                              "text-[15px] leading-[20px] font-semibold text-textPrimary truncate",
                              isCompletedCard && "line-through opacity-75",
                            )}
                          >
                            {c.title}
                          </div>
                          <div className="flex items-center gap-1.5 text-[12px] leading-[16px] text-textSecondary mt-1 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{
                                backgroundColor:
                                  c.board_color || "var(--pulse-accent)",
                              }}
                            />
                            <span className="truncate">
                              {c.board_name} · {c.list_name}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
            </div>
          );
        })()}

        {/* Boards Grid Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 mb-4"
          data-tour="boards"
        >
          <h2 className="text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary">
            Your boards
          </h2>
          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-textSecondary pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter boards"
              aria-label="Filter boards"
              className="w-full min-h-[44px] pl-10 pr-4 bg-panel border border-border rounded-[10px] text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none hig-transition focus:border-accent focus:ring-2 focus:ring-accent/30"
            />
          </div>
        </div>

        {search && !filtered.length && (
          <div className="bg-panel rounded-[14px] border border-border p-5 mb-6 flex flex-wrap items-center justify-between gap-4 shadow-soft">
            <div>
              <div className="text-[17px] leading-[22px] font-semibold text-textPrimary">
                No board found for '{search}'
              </div>
              <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
                Create a workspace shaped around your idea.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => {
                setPrompt(search);
                setAiOpen(true);
              }}
            >
              <Sparkles size={16} />
              Generate board
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 mb-10 min-w-0">
          {filtered.map((board) => (
            <BoardTile
              key={board.id}
              board={board}
              onDelete={setConfirmBoard}
            />
          ))}
        </div>

        {/* Templates Grid */}
        <div
          className="flex items-center justify-between mb-4"
          data-tour="templates"
        >
          <div>
            <h2 className="text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary">
              Start from a template
            </h2>
            <p className="text-[15px] leading-[20px] text-textSecondary mt-0.5">
              A focused starting point for common workflows.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 pb-6 min-w-0">
          {templates.map((t, idx) => (
            <TemplateTile
              key={t.id}
              template={t}
              isLocked={!plan?.is_premium && idx >= 4}
              onClick={() => {
                if (!plan?.is_premium && idx >= 4) {
                  openUpgradeModal(
                    `Unlock "${t.name}" and all Pro templates with Pulse Premium.`,
                  );
                  return;
                }
                setTemplate(t);
                setPrompt("");
                setHasTypedBoardInput(false);
                setAiTaskPreview(null);
              }}
            />
          ))}
        </div>
      </main>

      {/* AI Board Generator Modal */}
      {aiOpen && (
        <Modal
          title="Generate a board with AI"
          onClose={() => !loading && setAiOpen(false)}
        >
          <div className="p-5 space-y-4">
            {aiError && (
              <p className="text-[13px] leading-[18px] text-danger font-medium bg-danger/10 rounded-[10px] px-3 py-2">
                {aiError}
              </p>
            )}
            <p className="text-[15px] leading-[20px] text-textSecondary">
              Describe what you want to build and Pulse AI will structure the
              lists and starter tasks based on your prompt.
            </p>
            <textarea
              autoFocus
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={loading}
              placeholder="e.g. Launch a new mobile app"
              className="w-full h-28 resize-none p-3.5 rounded-[10px] border border-border bg-panel text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none hig-transition focus:border-accent focus:ring-2 focus:ring-accent/30"
            />
            {loading && (
              <div className="p-3.5 bg-panel rounded-[14px] border border-border flex items-center gap-3 text-[15px] leading-[20px]">
                <div className="w-8 h-8 shrink-0">
                  <Lottie
                    src={loadingAnimation || "/animation/loadingbar.json"}
                    autoplay
                    loop
                    className="w-full h-full"
                    style={{ width: "100%", height: "100%" }}
                  />
                </div>
                <div className="flex-1">
                  <span className="font-medium text-textPrimary">{status}</span>
                  <div className="w-full h-1.5 bg-nested rounded-full overflow-hidden mt-2">
                    <div className="h-full bg-accent rounded-full animate-pulse w-2/3" />
                  </div>
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="plain"
                onClick={() => setAiOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={generate}
                disabled={loading || !prompt.trim()}
              >
                <Sparkles size={16} />
                {loading ? "Generating..." : "Generate board"}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Template / New Board Modal */}
      {template && (
        <Modal
          width="max-w-xl"
          title={
            template.name === "New Board"
              ? "Create New Board"
              : `Start from ${template.name}`
          }
          onClose={() => {
            setTemplate(null);
            setHasTypedBoardInput(false);
            setAiTaskPreview(null);
          }}
        >
          <div className="p-5 sm:p-6 space-y-5">
            {/* Live Board Preview Card */}
            <div className="rounded-[16px] border border-border bg-panelAlt overflow-hidden shadow-soft">
              <div
                className="h-2.5 w-full hig-transition"
                style={{ backgroundColor: selectedColor }}
              />
              <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-10 h-10 rounded-[12px] flex items-center justify-center text-white shrink-0 shadow-soft"
                    style={{ backgroundColor: selectedColor }}
                  >
                    <Kanban size={18} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-textSecondary">
                      Board Preview
                    </div>
                    <div className="text-[18px] leading-[24px] font-bold text-textPrimary truncate">
                      {prompt.trim() || template.name}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(template.lists || []).slice(0, 3).map((l) => (
                    <span
                      key={l}
                      className="text-[11px] leading-[14px] font-semibold bg-panel border border-border px-2.5 py-1 rounded-full text-textSecondary"
                    >
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[13px] leading-[18px] font-semibold text-textPrimary mb-1.5">
                Board name
              </label>
              <AiSuggestInput
                autoFocus
                type="board"
                value={prompt}
                onChange={(val) => {
                  setHasTypedBoardInput(true);
                  setPrompt(val);
                }}
                placeholder="e.g. Mobile App Launch, Q1 Marketing, Study Plan..."
                className="w-full min-h-[46px] bg-panel border border-border rounded-[12px] px-3.5 text-[15px] leading-[20px] focus:border-accent"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[13px] leading-[18px] font-semibold text-textPrimary">
                  Board theme color
                </label>
                <span className="text-[12px] text-textSecondary font-mono uppercase">
                  {selectedColor}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-[14px] bg-panelAlt border border-border">
                {FREE_COLORS.map((c) => {
                  const active = selectedColor === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Select color ${c}`}
                      onClick={() => setSelectedColor(c)}
                      className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                    >
                      <span
                        className={cx(
                          "w-7 h-7 rounded-full hig-transition border border-black/15 flex items-center justify-center text-white",
                          active
                            ? "ring-2 ring-accent ring-offset-2 ring-offset-panelAlt scale-110"
                            : "hover:scale-105 opacity-85 hover:opacity-100",
                        )}
                        style={{ backgroundColor: c }}
                      >
                        {active && <Check size={13} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
                {plan?.is_premium ? (
                  PREMIUM_COLORS.slice(5).map((c) => {
                    const active = selectedColor === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Select color ${c}`}
                        onClick={() => setSelectedColor(c)}
                        className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                      >
                        <span
                          className={cx(
                            "w-7 h-7 rounded-full hig-transition border border-black/15 flex items-center justify-center text-white",
                            active
                              ? "ring-2 ring-accent ring-offset-2 ring-offset-panelAlt scale-110"
                              : "hover:scale-105 opacity-85 hover:opacity-100",
                          )}
                          style={{ backgroundColor: c }}
                        >
                          {active && <Check size={13} strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openUpgradeModal(
                        "Unlock full color palette and custom hex with Premium.",
                      )
                    }
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-3 ml-1 rounded-full bg-panel border border-border text-[12px] leading-[16px] font-semibold text-textPrimary hover:bg-nested hig-transition cursor-pointer"
                    title="Unlock 10+ premium colors"
                  >
                    <Lock size={12} /> +10 colors
                  </button>
                )}
              </div>
            </div>

            {hasTypedBoardInput && previewLoading && (
              <div className="p-3.5 rounded-[14px] bg-panelAlt border border-border flex items-center gap-2.5 text-[13px] leading-[18px] text-textSecondary animate-pulse">
                <Sparkles size={16} className="text-accent shrink-0" />
                <span>
                  Pulse AI is suggesting starter tasks for{" "}
                  <b>"{prompt.trim()}"</b>...
                </span>
              </div>
            )}

            {hasTypedBoardInput && aiTaskPreview ? (
              <div className="rounded-[14px] border border-border bg-panel p-4 shadow-soft">
                <div className="flex items-start gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-[10px] bg-accentTint flex items-center justify-center shrink-0 text-accent">
                    <Sparkles size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[15px] leading-[20px] text-textPrimary">
                        Contextual AI Suggestions
                      </span>
                      <span className="text-[12px] leading-[16px] font-semibold px-2 py-0.5 rounded-full bg-accentTint text-accent">
                        Based on your input
                      </span>
                    </div>
                    <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
                      Suggested lists and starter tasks tailored to{" "}
                      <b>"{prompt.trim()}"</b>:
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
                  {aiTaskPreview.lists.map((stage, sIdx) => (
                    <div
                      key={sIdx}
                      className="bg-panelAlt border border-border rounded-[10px] p-2.5 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] leading-[18px] font-semibold text-textPrimary truncate">
                          {stage.name}
                        </span>
                        <span className="text-[12px] leading-[16px] text-textSecondary bg-panel px-2 py-0.5 rounded-full font-mono">
                          {stage.cards?.length || 0}
                        </span>
                      </div>
                      <ul className="space-y-1">
                        {(stage.cards || []).map((task, tIdx) => (
                          <li
                            key={tIdx}
                            className="text-[12px] leading-[16px] text-textSecondary flex items-start gap-1.5"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                            <span
                              className="truncate"
                              title={
                                typeof task === "string" ? task : task?.title
                              }
                            >
                              {typeof task === "string" ? task : task?.title}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <span className="block text-[13px] leading-[18px] font-semibold text-textSecondary mb-2">
                  Included starter lists
                </span>
                <div className="flex flex-wrap gap-2">
                  {(template.lists || []).map((l) => (
                    <span
                      key={l}
                      className="text-[13px] leading-[18px] bg-panelAlt border border-border px-3 py-1 rounded-full text-textPrimary font-medium"
                    >
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
              <Button
                type="button"
                variant="plain"
                onClick={() => {
                  setTemplate(null);
                  setHasTypedBoardInput(false);
                  setAiTaskPreview(null);
                }}
              >
                Cancel
              </Button>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setTemplate(null);
                    setAiTaskPreview(null);
                    setAiOpen(true);
                  }}
                >
                  <Sparkles size={15} />
                  Generate with AI
                </Button>

                {hasTypedBoardInput && aiTaskPreview ? (
                  <Button
                    type="button"
                    onClick={createWithAiPlus}
                    disabled={creatingPlus}
                    title="Create board with AI pre-built tasks"
                  >
                    <Sparkles size={15} />
                    <span>{creatingPlus ? "Creating..." : "Create+"}</span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold uppercase tracking-wide opacity-90">
                      <Crown size={12} /> Pro
                    </span>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={createTemplate}
                    disabled={creatingPlus}
                  >
                    <Plus size={16} />
                    Create board
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Confirm Delete Modal */}
      {confirmBoard && (
        <Modal title="Delete board?" onClose={() => setConfirmBoard(null)}>
          <div className="p-5">
            <p className="text-[15px] leading-[20px] text-textSecondary">
              "{confirmBoard.name}" and all its lists and cards will be
              permanently deleted.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setConfirmBoard(null)}
              >
                Cancel
              </Button>
              <Button type="button" variant="danger" onClick={handleDelete}>
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
