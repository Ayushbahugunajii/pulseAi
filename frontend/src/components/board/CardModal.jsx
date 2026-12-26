import { useState, useEffect } from "react";
import {
  Sparkles,
  ListChecks,
  MessageSquare,
  Send,
  Plus,
  Trash2,
  Play,
  Square,
  X,
  Lock,
} from "lucide-react";
import { cx, toTitleCase } from "@/lib/utils";
import { usePulseStore } from "@/store/usePulseStore";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { api } from "@/lib/api";

export default function CardModal({ board, card, onClose }) {
  const {
    user,
    updateCard,
    deleteCard,
    activeTimer,
    setTimer,
    addChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    addComment,
    deleteComment,
    addLabel,
    deleteLabel,
    addAssignee,
    removeAssignee,
    logTime,
    workspaceMembers,
    fetchWorkspaceMembers,
  } = usePulseStore();

  const liveCard = usePulseStore((s) => {
    const b = s.boards.find((bd) => bd.id === board.id);
    if (!b) return card;
    for (const l of b.lists) {
      const found = l.cards.find((c) => c.id === card.id);
      if (found) return found;
    }
    return card;
  });

  const isCreator = liveCard.created_by === user?.id;
  const [newLabel, setNewLabel] = useState("");
  const [draft, setDraft] = useState(liveCard);
  const [newItem, setNewItem] = useState("");
  const [comment, setComment] = useState("");
  const [, setTick] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiItems, setAiItems] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [assigneePopup, setAssigneePopup] = useState(false);
  const [summaryText, setSummaryText] = useState("");
  const [aiError, setAiError] = useState("");

  useEffect(() => {
    setDraft(liveCard);
  }, [liveCard]);

  useEffect(() => {
    fetchWorkspaceMembers();
  }, [fetchWorkspaceMembers]);

  const save = (updates) => {
    if (!isCreator) return;
    const formattedUpdates = { ...updates };
    if (updates.title !== undefined) {
      formattedUpdates.title = toTitleCase(updates.title);
    }
    const next = { ...draft, ...formattedUpdates };
    setDraft(next);
    updateCard(board.id, card.id, formattedUpdates);
  };

  const startTimer = () => setTimer({ cardId: card.id, startedAt: Date.now() });
  const elapsed =
    activeTimer?.cardId === card.id
      ? Math.floor((Date.now() - activeTimer.startedAt) / 1000)
      : 0;

  useEffect(() => {
    if (!activeTimer) return undefined;
    const id = setInterval(() => setTick((s) => !s), 1000);
    return () => clearInterval(id);
  }, [activeTimer]);

  const handleAddComment = () => {
    if (!comment.trim()) return;
    addComment(board.id, card.id, comment.trim());
    setComment("");
  };

  const generateSubtasks = async () => {
    setAiLoading(true);
    setAiError("");
    try {
      const { subtasks } = await api.aiSubtasks({
        title: draft.title,
        description: draft.description,
      });
      setAiItems(subtasks);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const generateSummary = async () => {
    setSummaryLoading(true);
    setAiError("");
    try {
      const { summary } = await api.aiSummarizeComments({
        card_id: card.id,
        title: draft.title,
      });
      setSummaryText(summary);
      setShowSummary(true);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setSummaryLoading(false);
    }
  };

  const completedChecklistCount = (draft.checklist || []).filter(
    (x) => x.is_done,
  ).length;
  const checklistPct = draft.checklist?.length
    ? (completedChecklistCount / draft.checklist.length) * 100
    : 0;

  return (
    <Modal title="Card Details" width="max-w-3xl" onClose={onClose}>
      <div className="p-5 sm:p-6 space-y-6">
        {/* Title Row */}
        <div className="flex items-center gap-2">
          <input
            value={draft.title}
            onChange={(e) => {
              if (!isCreator) return;
              setDraft((d) => ({ ...d, title: e.target.value }));
            }}
            onBlur={() => {
              if (!isCreator) return;
              const formatted = toTitleCase(draft.title);
              setDraft((d) => ({ ...d, title: formatted }));
              save({ title: formatted });
            }}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            readOnly={!isCreator}
            aria-label="Card title"
            className={cx(
              "w-full min-h-[44px] px-2 -ml-2 rounded-[10px] text-[22px] leading-[28px] font-bold tracking-[-0.015em] text-textPrimary bg-transparent outline-none hig-transition",
              isCreator
                ? "focus:bg-panel focus:ring-2 focus:ring-accent/30"
                : "cursor-default",
            )}
          />
          {!isCreator && (
            <span
              title="Only the card creator can edit these details"
              className="shrink-0 w-9 h-9 rounded-full bg-panel border border-border flex items-center justify-center text-textSecondary"
            >
              <Lock size={14} />
            </span>
          )}
        </div>

        {/* Main 2-Column Content */}
        <div className="grid md:grid-cols-[1fr_256px] gap-6">
          {/* Left Column: Description, Checklist, Comments */}
          <div className="space-y-6 min-w-0">
            {/* Description */}
            <div>
              <label className="block text-[13px] leading-[18px] font-semibold text-textSecondary mb-2">
                Description
              </label>
              <textarea
                value={draft.description || ""}
                onChange={(e) => save({ description: e.target.value })}
                readOnly={!isCreator}
                placeholder="Add a description..."
                className={cx(
                  "w-full h-28 p-3.5 bg-panel border border-border rounded-[14px] text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary resize-none outline-none hig-transition",
                  isCreator
                    ? "focus:border-accent focus:ring-2 focus:ring-accent/30"
                    : "cursor-default text-textSecondary",
                )}
              />
            </div>

            {/* Checklist */}
            <section className="bg-panel border border-border rounded-[14px] p-4 shadow-soft space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary flex items-center gap-2">
                  <ListChecks size={18} className="text-accent" />
                  Checklist
                  {draft.checklist.length > 0 && (
                    <span className="text-[12px] leading-[16px] font-semibold text-textSecondary bg-panelAlt px-2 py-0.5 rounded-full">
                      {completedChecklistCount}/{draft.checklist.length}
                    </span>
                  )}
                </h3>
                <Button
                  type="button"
                  variant="secondary"
                  className="!px-3.5 text-[13px] leading-[18px]"
                  onClick={generateSubtasks}
                  disabled={aiLoading}
                >
                  <Sparkles size={14} />
                  {aiLoading ? "Generating..." : "Generate subtasks"}
                </Button>
              </div>

              {aiError && (
                <p className="text-[13px] leading-[18px] text-danger font-medium bg-danger/10 rounded-[10px] px-3 py-2">
                  {aiError}
                </p>
              )}

              {aiItems.length > 0 && (
                <div className="p-3.5 bg-panelAlt border border-border rounded-[14px] space-y-2">
                  <div className="text-[13px] leading-[18px] font-semibold text-accent">
                    Suggested subtasks
                  </div>
                  {aiItems.map((i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 py-1"
                    >
                      <span className="text-[15px] leading-[20px] text-textPrimary">
                        {i}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add subtask ${i}`}
                        onClick={() => {
                          addChecklistItem(board.id, card.id, i);
                          setAiItems(aiItems.filter((x) => x !== i));
                        }}
                        className="w-11 h-11 rounded-full bg-accentTint text-accent hover:bg-accent hover:text-accentFg flex items-center justify-center hig-transition cursor-pointer shrink-0"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="h-2 bg-nested rounded-full overflow-hidden">
                <div
                  className="h-full bg-success rounded-full hig-transition"
                  style={{ width: `${checklistPct}%` }}
                />
              </div>

              <div className="divide-y divide-border">
                {draft.checklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 py-1.5 group"
                  >
                    <label className="flex items-center gap-3 flex-1 min-w-0 min-h-[44px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!item.is_done}
                        onChange={() =>
                          toggleChecklistItem(
                            board.id,
                            card.id,
                            item.id,
                            !item.is_done,
                          )
                        }
                        className="w-5 h-5 rounded accent-success cursor-pointer shrink-0"
                      />
                      <span
                        className={cx(
                          "text-[15px] leading-[20px] flex-1 min-w-0 break-words",
                          item.is_done
                            ? "line-through text-textSecondary"
                            : "text-textPrimary",
                        )}
                      >
                        {item.text}
                      </span>
                    </label>
                    <button
                      type="button"
                      aria-label={`Delete checklist item ${item.text}`}
                      onClick={() =>
                        deleteChecklistItem(board.id, card.id, item.id)
                      }
                      className="w-11 h-11 rounded-full flex items-center justify-center opacity-70 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 text-danger hover:bg-danger/10 hig-transition cursor-pointer shrink-0"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && newItem.trim()) {
                      addChecklistItem(board.id, card.id, newItem.trim());
                      setNewItem("");
                    }
                  }}
                  placeholder="Add checklist item"
                  className="flex-1 min-h-[44px] px-3.5 bg-panelAlt border border-border rounded-[10px] text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
                <Button
                  type="button"
                  onClick={() => {
                    if (newItem.trim())
                      addChecklistItem(board.id, card.id, newItem.trim());
                    setNewItem("");
                  }}
                >
                  Add
                </Button>
              </div>
            </section>

            {/* Comments */}
            <section className="bg-panel border border-border rounded-[14px] p-4 shadow-soft space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary flex items-center gap-2">
                  <MessageSquare size={18} className="text-accent" />
                  Comments
                </h3>
                {draft.comments.length > 0 && !showSummary && (
                  <Button
                    type="button"
                    variant="secondary"
                    className="!px-3.5 text-[13px] leading-[18px]"
                    onClick={generateSummary}
                    disabled={summaryLoading}
                  >
                    <Sparkles size={14} />
                    {summaryLoading ? "Summarizing..." : "Summarize"}
                  </Button>
                )}
              </div>

              {showSummary && (
                <div className="p-3.5 bg-panelAlt border border-border rounded-[14px] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[13px] leading-[18px] font-semibold text-accent">
                      <Sparkles size={14} />
                      AI Summary
                    </span>
                    <button
                      type="button"
                      aria-label="Close AI summary"
                      onClick={() => setShowSummary(false)}
                      className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-nested hig-transition cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <p className="text-[15px] leading-[20px] text-textPrimary">
                    {summaryText}
                  </p>
                </div>
              )}

              <div className="space-y-3">
                {draft.comments.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5 group">
                    <Avatar user={{ name: c.user_name }} />
                    <div className="bg-panelAlt border border-border rounded-[14px] p-3 flex-1 min-w-0">
                      <div className="text-[13px] leading-[18px] font-semibold text-textPrimary flex items-center justify-between gap-2">
                        <span className="truncate">
                          {c.user_name}{" "}
                          <span className="font-normal text-[12px] leading-[16px] text-textSecondary ml-1">
                            {new Date(c.created_at).toLocaleString()}
                          </span>
                        </span>
                        <button
                          type="button"
                          aria-label="Delete comment"
                          onClick={() =>
                            deleteComment(board.id, card.id, c.id)
                          }
                          className="w-9 h-9 -mr-1 rounded-full flex items-center justify-center opacity-70 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 text-danger hover:bg-danger/10 hig-transition cursor-pointer shrink-0"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="text-[15px] leading-[20px] text-textPrimary mt-1 break-words">
                        {c.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                  placeholder="Write a comment..."
                  className="flex-1 min-h-[44px] px-3.5 bg-panelAlt border border-border rounded-[10px] text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
                <Button
                  type="button"
                  aria-label="Send comment"
                  onClick={handleAddComment}
                >
                  <Send size={15} />
                </Button>
              </div>
            </section>
          </div>

          {/* Right Column: Metadata Sidebar (solid cards inside glass Modal — no glass-on-glass) */}
          <aside className="space-y-4">
            {/* Due Date */}
            <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
              <label className="text-[13px] leading-[18px] font-semibold text-textSecondary flex items-center gap-1.5 mb-2">
                Due date
                {!isCreator && <Lock size={12} className="text-textSecondary" />}
              </label>
              <input
                type="date"
                value={draft.due_date || ""}
                onChange={(e) => save({ due_date: e.target.value })}
                disabled={!isCreator}
                className={cx(
                  "w-full min-h-[44px] px-3 bg-panelAlt border border-border rounded-[10px] text-[14px] leading-[20px] text-textPrimary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30",
                  !isCreator && "cursor-not-allowed opacity-60",
                )}
              />
            </div>

            {/* Assignees */}
            <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft relative">
              <label className="text-[13px] leading-[18px] font-semibold text-textSecondary flex items-center gap-1.5 mb-2.5">
                Assignees
                {!isCreator && <Lock size={12} className="text-textSecondary" />}
              </label>
              <div className="flex flex-wrap gap-1.5 items-center">
                {draft.assignees.map((u) => (
                  <span
                    key={u.id}
                    className="inline-flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full text-[13px] leading-[18px] bg-accentTint text-accent font-semibold"
                  >
                    <Avatar user={u} size="xs" />
                    <span>{u.name.split(" ")[0]}</span>
                    {isCreator && (
                      <button
                        type="button"
                        aria-label={`Remove ${u.name}`}
                        onClick={() => removeAssignee(board.id, card.id, u.id)}
                        className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-accent/20 cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </span>
                ))}
                {isCreator && (
                  <button
                    type="button"
                    aria-label="Assign workspace member"
                    onClick={() => {
                      if (!assigneePopup) fetchWorkspaceMembers();
                      setAssigneePopup(!assigneePopup);
                    }}
                    className="w-11 h-11 rounded-full border border-dashed border-border hover:border-accent flex items-center justify-center text-textSecondary hover:text-accent hover:bg-panelAlt hig-transition cursor-pointer"
                  >
                    <Plus size={16} />
                  </button>
                )}
              </div>
              {draft.assignees.length === 0 && !assigneePopup && (
                <p className="text-[13px] leading-[18px] text-textSecondary mt-2">
                  No one assigned yet
                </p>
              )}

              {isCreator && assigneePopup && (
                <div className="absolute right-0 z-20 mt-2 w-64 bg-panel border border-border rounded-[14px] shadow-medium p-3 max-h-64 overflow-y-auto">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[13px] leading-[18px] font-semibold text-textPrimary">
                      Assign a member
                    </span>
                    <button
                      type="button"
                      aria-label="Close member list"
                      onClick={() => setAssigneePopup(false)}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-textSecondary hover:bg-nested cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  {workspaceMembers.length === 0 && (
                    <p className="text-[13px] leading-[18px] text-textSecondary py-2">
                      No members in this workspace yet. Invite someone from
                      Settings → Members.
                    </p>
                  )}
                  <div className="space-y-1">
                    {workspaceMembers.map((m) => {
                      const alreadyAssigned = draft.assignees.some(
                        (a) => a.id === m.id,
                      );
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            if (!alreadyAssigned) {
                              addAssignee(board.id, card.id, m.id);
                            }
                            setAssigneePopup(false);
                          }}
                          disabled={alreadyAssigned}
                          className={cx(
                            "w-full min-h-[44px] flex items-center gap-2.5 p-2 rounded-[10px] text-left hig-transition",
                            alreadyAssigned
                              ? "opacity-50 cursor-not-allowed"
                              : "hover:bg-panelAlt cursor-pointer",
                          )}
                        >
                          <Avatar user={m} />
                          <div className="flex-1 min-w-0">
                            <div className="text-[13px] leading-[18px] font-semibold text-textPrimary truncate">
                              {m.name}
                            </div>
                            <div className="text-[12px] leading-[16px] text-textSecondary truncate">
                              {m.email}
                            </div>
                          </div>
                          {alreadyAssigned && (
                            <span className="text-[11px] font-semibold text-success shrink-0">
                              Assigned
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Time Tracking */}
            <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
              <label className="block text-[13px] leading-[18px] font-semibold text-textSecondary mb-2">
                Time tracking
              </label>
              <div className="bg-panelAlt border border-border rounded-[10px] p-3">
                <div className="font-mono font-bold text-[22px] leading-[28px] text-textPrimary">
                  {Math.floor((draft.time_logged_minutes || 0) / 60)}h{" "}
                  {(draft.time_logged_minutes || 0) % 60}m
                </div>
                {activeTimer?.cardId === card.id ? (
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full mt-2.5"
                    onClick={() => {
                      logTime(board.id, card.id, Math.floor(elapsed / 60));
                      setTimer(null);
                    }}
                  >
                    <Square size={14} />
                    Stop timer
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full mt-2.5"
                    onClick={startTimer}
                  >
                    <Play size={14} />
                    Start timer
                  </Button>
                )}
              </div>
            </div>

            {/* Labels */}
            <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
              <label className="text-[13px] leading-[18px] font-semibold text-textSecondary flex items-center gap-1.5 mb-2.5">
                Labels
                {!isCreator && <Lock size={12} className="text-textSecondary" />}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {draft.labels.map((l) => (
                  <span
                    key={l.id}
                    className="inline-flex items-center gap-1 text-[12px] leading-[16px] px-2.5 py-1 rounded-full bg-accentTint text-accent font-semibold"
                  >
                    {l.label}
                    {isCreator && (
                      <button
                        type="button"
                        aria-label={`Remove label ${l.label}`}
                        onClick={() => deleteLabel(board.id, card.id, l.id)}
                        className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-accent/20 cursor-pointer"
                      >
                        <X size={11} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {isCreator && (
                <div className="mt-2.5">
                  <input
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newLabel.trim()) {
                        addLabel(board.id, card.id, newLabel.trim());
                        setNewLabel("");
                      }
                    }}
                    placeholder="Add a label"
                    className="w-full min-h-[44px] px-3 bg-panelAlt border border-border rounded-[10px] text-[14px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                  />
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Destructive Delete Action (Red strictly for destructive action) */}
        {isCreator &&
          (confirmDelete ? (
            <div className="p-4 bg-danger/10 border border-danger/25 rounded-[14px] flex flex-wrap items-center justify-between gap-3">
              <span className="text-[15px] leading-[20px] font-medium text-textPrimary">
                Delete this card permanently?
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => {
                    deleteCard(board.id, card.id);
                    onClose();
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          ) : (
            <div className="pt-2 border-t border-border flex justify-start">
              <Button
                type="button"
                variant="plain"
                className="!text-danger hover:!bg-danger/10 !px-3"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={15} />
                Delete card
              </Button>
            </div>
          ))}
      </div>
    </Modal>
  );
}
