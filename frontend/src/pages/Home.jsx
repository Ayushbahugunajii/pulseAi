import { useState, useEffect } from "react";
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
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { users, templates } from "@/lib/mockData";
import { api } from "@/lib/api";
import {
  makeAiBoard,
  makeBoardFromTemplate,
  makeMockBoard,
} from "@/lib/boardTemplates";
import AppLayout from "@/components/layout/AppLayout";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Stat from "@/components/home/Stat";
import BoardTile from "@/components/home/BoardTile";
import TemplateTile from "@/components/home/TemplateTile";
import useAutoTour from "@/hooks/useAutoTour";
import AiSuggestInput from "@/components/ui/AiSuggestInput";
import { cx, toTitleCase } from "@/lib/utils";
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
  } = usePulseStore();
  const [search, setSearch] = useState("");
  const [aiOpen, setAiOpen] = useState(false);
  const [template, setTemplate] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [selectedColor, setSelectedColor] = useState("#F5CB5C");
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
    if (!template) {
      setAiTaskPreview(null);
      setPreviewLoading(false);
      return;
    }

    const nameToAnalyze = (prompt || template.name || "").trim();
    if (nameToAnalyze.length < 2) {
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
  }, [template, prompt]);

  const FREE_COLORS = ["#F5CB5C", "#8FB8A8", "#E9A6A6", "#9DB4E0", "#C7B8E8"];
  const PREMIUM_COLORS = [
    "#F5CB5C", "#8FB8A8", "#E9A6A6", "#9DB4E0", "#C7B8E8",
    "#E76F51", "#2A9D8F", "#264653", "#E63946", "#457B9D",
    "#6D597A", "#355070", "#588157", "#3D5A80", "#EE6C4D",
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

  const openCardsTotal = boards.reduce(
    (a, b) =>
      a +
      ((b.lists || []).length
        ? (b.lists || []).reduce(
            (x, l) =>
              x + (l.cards || []).filter((c) => !c.is_completed).length,
            0,
          )
        : Number(b.open_card_count ?? b.card_count) || 0),
    0,
  );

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

  const generateMock = () => {
    setLoading(true);
    const statuses = [
      "Picking a project idea...",
      "Building task lists...",
      "Filling in sample cards...",
    ];
    statuses.forEach((s, i) => setTimeout(() => setStatus(s), i * 700));
    setTimeout(async () => {
      const localBoard = makeMockBoard(users);
      const created = await addBoard(localBoard);
      setLoading(false);
      setAiOpen(false);
      if (created) navigate(`/board/${created.id}`);
    }, 2200);
  };

  const createTemplate = async () => {
    const localBoard = makeBoardFromTemplate(
      { ...template, color: selectedColor },
      prompt || template.name,
      users,
    );
    const created = await addBoard(localBoard);
    if (created) {
      setTemplate(null);
      setPrompt("");
      setAiTaskPreview(null);
      navigate(`/board/${created.id}`);
    }
  };

  const createWithAiPlus = async () => {
    if (!plan?.is_premium) {
      openUpgradeModal(
        "AI Pre-built Task Lists (Create+) is a Premium feature. Upgrade to Premium to instantly spin up boards packed with smart starter tasks."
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
        name: prompt || template.name,
        color: selectedColor,
        lists: listsToUse,
      });

      if (created) {
        setTemplate(null);
        setPrompt("");
        setAiTaskPreview(null);
        navigate(`/board/${created.id}`);
      }
    } finally {
      setCreatingPlus(false);
    }
  };

  return (
    <AppLayout>
      <main className="h-full p-5 md:p-8 max-w-[1500px] w-full mx-auto overflow-y-auto">
        {" "}
        <div className="flex flex-wrap justify-between items-end gap-4 mb-7">
          <div>
            <div className="text-sm text-textSecondary mb-2">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              Good morning, {user?.name?.split(" ")[0] || "Alex"}
            </h1>
            <p className="text-textSecondary mt-1">
              Here's what's moving across your workspace.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              data-tour="ai-generate"
              className="ai-golden-flow-btn group"
            >
              <span className="ai-golden-flow-inner">
                <Sparkles size={16} className="text-amber-500 group-hover:rotate-12 transition-transform duration-300 shrink-0" />
                <span className="font-semibold text-sm text-amber-600 group-hover:text-amber-500 transition-colors">
                  Generate with AI
                </span>
              </span>
            </button>
            <Button
              data-tour="new-board"
              onClick={() => {
                setPrompt("");
                setSelectedColor("#F5CB5C");
                setTemplate({
                  name: "New Board",
                  lists: ["To Do", "In Progress", "Done"],
                  color: "#F5CB5C",
                });
              }}
            >
              <Plus size={17} />
              New board
            </Button>
          </div>
        </div>
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <Stat
            label="Active boards"
            value={boards.length}
            detail="Across your workspace"
          />
          <Stat
            label="Open cards"
            value={openCardsTotal}
            detail="Keep the momentum going"
          />
          <Stat
            label="Due this week"
            value={dueThisWeekCount}
            detail={
              overdueCount > 0
                ? `${overdueCount} overdue need attention`
                : `${completedThisWeekCount} completed this week`
            }
            danger={overdueCount > 0}
          />
        </section>

        {/* Real-Time Weekly Updates Section */}
        <section className="bg-panel rounded-xl border border-border p-4 md:p-5 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <CalendarClock size={17} className="text-accent" />
              <h2 className="font-bold text-sm md:text-base">Weekly Updates</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success/15 text-success text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                Live
              </span>
            </div>
            <span className="text-xs text-textSecondary">
              {dueThisWeekCount} due this week · {overdueCount} overdue ·{" "}
              {completedThisWeekCount} completed
            </span>
          </div>

          {!weeklySummary ||
          ((weeklySummary.dueCards || []).length === 0 &&
            (weeklySummary.recentCompleted || []).length === 0) ? (
            <div className="text-xs text-textSecondary py-3 bg-panelAlt rounded-lg px-3 border border-border/60">
              No cards due this week or completed recently. Add due dates or complete tasks on any board to see live weekly updates here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Upcoming / Overdue Cards */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-textSecondary">
                  Due & Overdue This Week
                </div>
                {(weeklySummary.dueCards || []).length === 0 ? (
                  <p className="text-xs text-textSecondary bg-panelAlt rounded-lg p-3">
                    You're all caught up on due dates for this week!
                  </p>
                ) : (
                  (weeklySummary.dueCards || []).slice(0, 4).map((c) => (
                    <Link
                      key={c.id}
                      to={`/board/${c.board_id}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-panelAlt hover:bg-nested/70 border border-border/70 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {c.is_overdue ? (
                          <AlertTriangle size={14} className="text-danger shrink-0" />
                        ) : (
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: c.board_color || "#F5CB5C" }}
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-textPrimary truncate">
                            {c.title}
                          </div>
                          <div className="text-[11px] text-textSecondary truncate">
                            {c.board_name} · {c.list_name}
                          </div>
                        </div>
                      </div>
                      <span
                        className={cx(
                          "text-[11px] font-medium shrink-0 px-2 py-0.5 rounded-full",
                          c.is_overdue
                            ? "bg-danger/15 text-danger"
                            : "bg-accent/25 text-textPrimary",
                        )}
                      >
                        {c.is_overdue ? "Overdue · " : ""}
                        {new Date(c.due_date).toLocaleDateString()}
                      </span>
                    </Link>
                  ))
                )}
              </div>

              {/* Completed This Week */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-textSecondary">
                  Completed This Week
                </div>
                {(weeklySummary.recentCompleted || []).length === 0 ? (
                  <p className="text-xs text-textSecondary bg-panelAlt rounded-lg p-3">
                    No tasks marked completed in the last 7 days yet.
                  </p>
                ) : (
                  (weeklySummary.recentCompleted || []).slice(0, 4).map((c) => (
                    <Link
                      key={c.id}
                      to={`/board/${c.board_id}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-panelAlt hover:bg-nested/70 border border-border/70 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 size={14} className="text-success shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-textPrimary line-through opacity-80 truncate">
                            {c.title}
                          </div>
                          <div className="text-[11px] text-textSecondary truncate">
                            {c.board_name} · {c.list_name}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] text-success font-semibold shrink-0">
                        Done
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </section>

        <div
          className="flex flex-wrap items-center justify-between gap-3 mb-4"
          data-tour="boards"
        >
          <h2 className="font-bold text-lg">Your boards</h2>
          <div className="relative w-full sm:w-64">
            <Search
              size={16}
              className="absolute left-3 top-2.5 text-textSecondary"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter boards"
              className="w-full h-9 pl-9 pr-3 bg-panel border border-border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
        </div>
        {search && !filtered.length && (
          <div className="bg-panel rounded-xl border border-border p-5 mb-5 flex items-center justify-between">
            <div>
              <b>No board found for '{search}'</b>
              <p className="text-sm text-textSecondary mt-1">
                Create a workspace shaped around your idea.
              </p>
            </div>
            <Button
              onClick={() => {
                setPrompt(search);
                setAiOpen(true);
              }}
            >
              <Sparkles size={15} />
              Generate board
            </Button>
          </div>
        )}
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-9">
          {filtered.map((board) => (
            <BoardTile
              key={board.id}
              board={board}
              onDelete={setConfirmBoard}
            />
          ))}
        </div>
        <div
          className="flex items-center justify-between mb-4"
          data-tour="templates"
        >
          <div>
            <h2 className="font-bold text-lg">Start from a template</h2>
            <p className="text-sm text-textSecondary">
              A focused starting point for common workflows.
            </p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {templates.map((t, idx) => (
            <TemplateTile
              key={t.id}
              template={t}
              isLocked={!plan?.is_premium && idx >= 4}
              onClick={() => {
                if (!plan?.is_premium && idx >= 4) {
                  openUpgradeModal(
                    `Unlock "${t.name}" and all Pro templates with Pulse Premium.`
                  );
                  return;
                }
                setTemplate(t);
                setPrompt(t.name);
              }}
            />
          ))}
        </div>
      </main>
      {aiOpen && (
        <Modal
          title="Generate a board with AI"
          onClose={() => !loading && setAiOpen(false)}
        >
          {aiError && <p className="text-xs text-danger mt-3">{aiError}</p>}
          <div className="p-5">
            <p className="text-sm text-textSecondary mb-4">
              Describe what you're working on and Pulse will shape a useful
              starting board. Don't have a project in mind? Let Pulse surprise
              you.
            </p>
            <textarea
              autoFocus
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={loading}
              placeholder="e.g. Launch a new mobile app"
              className="w-full h-24 resize-none p-3 rounded-lg border border-border bg-panelAlt text-sm outline-none focus:ring-2 focus:ring-accent"
            />
            {loading && (
              <div className="mt-4 p-3 bg-accent/15 rounded-lg flex items-center gap-3 text-sm">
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
                  <div className="w-full h-1.5 bg-nested rounded-full overflow-hidden mt-1.5">
                    <div className="h-full bg-gradient-to-r from-accent to-amber-500 rounded-full animate-pulse w-2/3" />
                  </div>
                </div>
              </div>
            )}
            <div
              className="flex items-center gap-2 mt-4 p-3 bg-panelAlt rounded-lg border border-dashed border-textSecondary/40"
            >
              <span className="text-sm text-textSecondary flex-1">
                No idea what to build? Generate a random sample board.
              </span>
              <Button
                variant="outline"
                onClick={generateMock}
                disabled={loading}
              >
                <Sparkles size={15} />
                Surprise me
              </Button>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <Button
                variant="outline"
                onClick={() => setAiOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button onClick={generate} disabled={loading || !prompt.trim()}>
                <Sparkles size={15} />
                {loading ? "Generating..." : "Generate board"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {template && (
        <Modal
          title={
            template.name === "New Board"
              ? "Create new board"
              : `Start from ${template.name}`
          }
          onClose={() => {
            setTemplate(null);
            setAiTaskPreview(null);
          }}
        >
          <div className="p-5 max-w-lg w-full">
            <p className="text-sm text-textSecondary mb-3">
              Give your new board a name and select your theme color.
            </p>

            {/* Board Name Input with AI Auto-suggestion */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-textSecondary mb-1.5">
                Board name
              </label>
              <AiSuggestInput
                autoFocus
                type="board"
                value={prompt}
                onChange={setPrompt}
                placeholder={template.name}
                className="w-full h-10 bg-panelAlt border border-border rounded-lg px-3 text-sm focus:border-accent"
              />
            </div>

            {/* Color Palette */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-textSecondary mb-1.5">
                Board color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {FREE_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={cx(
                      "w-6 h-6 rounded-full transition-all border border-black/10",
                      selectedColor === c
                        ? "ring-2 ring-accent ring-offset-2 ring-offset-panel scale-110"
                        : "hover:scale-105 opacity-80 hover:opacity-100",
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
                {plan?.is_premium ? (
                  PREMIUM_COLORS.slice(5).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={cx(
                        "w-6 h-6 rounded-full transition-all border border-black/10",
                        selectedColor === c
                          ? "ring-2 ring-accent ring-offset-2 ring-offset-panel scale-110"
                          : "hover:scale-105 opacity-80 hover:opacity-100",
                      )}
                      style={{ backgroundColor: c }}
                    />
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openUpgradeModal(
                        "Unlock full color palette and custom hex with Premium.",
                      )
                    }
                    className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-nested text-[11px] text-textSecondary hover:text-accent border border-border/80"
                    title="Unlock 10+ premium colors"
                  >
                    <Lock size={10} /> +10 colors
                  </button>
                )}
              </div>
            </div>

            {/* AI Task List Preview / Recommendation */}
            {previewLoading && (
              <div className="p-3.5 rounded-xl bg-accent/10 border border-accent/20 flex items-center gap-2.5 text-xs text-textSecondary animate-pulse mb-4">
                <Sparkles size={16} className="text-accent animate-spin shrink-0" />
                <span>
                  Pulse AI is reading <b>"{prompt || template.name}"</b> and building your starter tasks...
                </span>
              </div>
            )}

            {aiTaskPreview ? (
              <div className="mb-5 rounded-xl border border-accent/30 bg-gradient-to-b from-accent/10 via-panelAlt to-panel p-3.5 shadow-sm">
                <div className="flex items-start gap-2.5 mb-2.5">
                  <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center shrink-0 text-accent">
                    <Sparkles size={15} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-xs text-textPrimary">
                        Pulse AI Pre-built Tasks
                      </span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        Ready to use
                      </span>
                    </div>
                    <p className="text-xs text-textSecondary mt-0.5 leading-relaxed">
                      Here is your ready-to-use task list! You don't need to create tasks from scratch — I already built this for you:
                    </p>
                  </div>
                </div>

                {/* Pre-built lists and tasks */}
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {aiTaskPreview.lists.map((stage, sIdx) => (
                    <div
                      key={sIdx}
                      className="bg-panel border border-border rounded-lg p-2 flex flex-col gap-1 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-textPrimary truncate">
                          {stage.name}
                        </span>
                        <span className="text-[10px] text-textSecondary bg-nested px-1.5 py-0.2 rounded-full font-mono">
                          {stage.cards?.length || 0}
                        </span>
                      </div>
                      <ul className="space-y-1">
                        {(stage.cards || []).map((task, tIdx) => (
                          <li
                            key={tIdx}
                            className="text-[11px] text-textSecondary flex items-start gap-1.5"
                          >
                            <span className="w-1 h-1 rounded-full bg-accent mt-1.5 shrink-0" />
                            <span
                              className="truncate"
                              title={typeof task === "string" ? task : task?.title}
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
              <div className="mt-3 mb-5">
                <span className="text-xs font-semibold text-textSecondary">
                  Lists included
                </span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(template.lists || []).map((l) => (
                    <span
                      key={l}
                      className="text-xs bg-nested px-2.5 py-1 rounded-full text-textSecondary"
                    >
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-border">
              <Button
                variant="outline"
                onClick={() => {
                  setTemplate(null);
                  setAiTaskPreview(null);
                }}
              >
                Cancel
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={createTemplate}
                  disabled={creatingPlus}
                >
                  Create board
                </Button>

                <button
                  type="button"
                  onClick={createWithAiPlus}
                  disabled={creatingPlus}
                  className={cx(
                    "relative group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all shadow-sm",
                    "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white hover:brightness-110 active:scale-95",
                    "ring-1 ring-amber-400/50",
                  )}
                  title="Create board with AI pre-built tasks"
                >
                  <Sparkles size={14} className="text-amber-200 animate-pulse" />
                  <span>{creatingPlus ? "Creating..." : "Create+"}</span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-wider bg-black/25 px-1.5 py-0.5 rounded text-amber-200">
                    <Crown size={11} /> PRO
                  </span>
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
      {confirmBoard && (
        <Modal title="Delete board?" onClose={() => setConfirmBoard(null)}>
          <div className="p-5">
            <p className="text-sm text-textSecondary">
              "{confirmBoard.name}" and all its lists and cards will be
              permanently deleted.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setConfirmBoard(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDelete}>
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
