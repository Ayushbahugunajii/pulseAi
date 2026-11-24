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
import { Search, UserPlus } from "lucide-react";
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
  // Read the card straight from the store instead of trusting the `card`
  // prop, which stays stale after addComment/deleteComment/checklist
  // actions update the store (the parent doesn't re-pass a fresh object
  // until it re-renders on its own).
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
  const [suggested, setSuggested] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiItems, setAiItems] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [assigneePopup, setAssigneePopup] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState("");
  const [summaryText, setSummaryText] = useState("");
  const [aiError, setAiError] = useState("");
  // Keep local draft in sync whenever the store's copy of this card changes
  // (comment/checklist added or deleted, etc.).
  useEffect(() => {
    setDraft(liveCard);
  }, [liveCard]);
  useEffect(() => {
    fetchWorkspaceMembers();
  }, []);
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
    const id = setInterval(() => setSuggested((s) => !s), 1000);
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
  const handleSearchUser = async () => {
    if (!searchEmail.trim()) return;
    setSearching(true);
    setSearchError("");
    setSearchResult(null);
    try {
      const user = await api.searchUserByEmail(searchEmail.trim());
      setSearchResult(user);
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleAssign = () => {
    if (!isCreator || !searchResult) return;
    const alreadyAssigned = draft.assignees.some(
      (a) => a.id === searchResult.id,
    );
    if (!alreadyAssigned) {
      addAssignee(board.id, card.id, searchResult.id);
    }
    setAssigneePopup(false);
    setSearchEmail("");
    setSearchResult(null);
    setSearchError("");
  };

  return (
    <Modal title="Card details" width="max-w-3xl" onClose={onClose}>
      <div className="max-h-[80vh] overflow-y-auto p-5">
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
            className={cx(
              "w-full text-xl font-bold outline-none border-b border-transparent pb-2",
              isCreator ? "focus:border-accent" : "cursor-default",
            )}
          />
          {!isCreator && (
            <span
              title="Only the card creator can edit these details"
              className="shrink-0"
            >
              <Lock size={14} className="text-textSecondary/50" />
            </span>
          )}
        </div>
        <div className="grid md:grid-cols-[1fr_240px] gap-6 mt-5">
          <div>
            <label className="text-xs font-bold text-textSecondary">
              Description
            </label>
            <textarea
              value={draft.description}
              onChange={(e) => save({ description: e.target.value })}
              readOnly={!isCreator}
              placeholder="Add a description..."
              className={cx(
                "w-full h-24 mt-2 p-3 bg-panelAlt border border-border rounded-lg text-sm resize-none outline-none",
                isCreator
                  ? "focus:ring-2 focus:ring-accent"
                  : "cursor-default text-textSecondary",
              )}
            />

            <div className="flex items-center justify-between mt-6 mb-3">
              <h3 className="font-bold flex items-center gap-2">
                <ListChecks size={17} />
                Checklist
              </h3>
              <Button
                variant="ghost"
                onClick={generateSubtasks}
                disabled={aiLoading}
              >
                <Sparkles size={14} />
                {aiLoading ? "Generating..." : "Generate subtasks"}
              </Button>
            </div>
            {aiError && <p className="text-xs text-danger mb-2">{aiError}</p>}
            {aiItems.length > 0 && (
              <div className="mb-3 p-3 bg-accent/20 border-l-2 border-accent rounded-r-lg text-sm">
                <div className="font-semibold mb-2">Suggested subtasks</div>
                {aiItems.map((i) => (
                  <div key={i} className="flex justify-between py-1">
                    <span>{i}</span>
                    <button
                      className="text-xs font-bold"
                      onClick={() => {
                        addChecklistItem(board.id, card.id, i);
                        setAiItems(aiItems.filter((x) => x !== i));
                      }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="h-2 bg-nested rounded-full mb-3">
              <div
                className="h-full bg-success rounded-full transition-all"
                style={{
                  width: `${
                    draft.checklist.length
                      ? (draft.checklist.filter((x) => x.is_done).length /
                          draft.checklist.length) *
                        100
                      : 0
                  }%`,
                }}
              />
            </div>
            {draft.checklist.map((item) => (
              <div key={item.id} className="flex items-center gap-2 py-2 group">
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
                  className="accent-success"
                />
                <span
                  className={cx(
                    "text-sm flex-1",
                    item.is_done && "line-through text-textSecondary",
                  )}
                >
                  {item.text}
                </span>
                <button
                  onClick={() =>
                    deleteChecklistItem(board.id, card.id, item.id)
                  }
                  className="opacity-0 group-hover:opacity-100 text-danger"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div className="flex gap-2 mt-2">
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
                className="flex-1 h-8 px-2 bg-panelAlt border border-border rounded text-xs"
              />
              <Button
                onClick={() => {
                  if (newItem.trim())
                    addChecklistItem(board.id, card.id, newItem.trim());
                  setNewItem("");
                }}
              >
                Add
              </Button>
            </div>

            <div className="flex items-center justify-between mt-7 mb-3">
              <h3 className="font-bold flex items-center gap-2">
                <MessageSquare size={17} />
                Comments
              </h3>
              {draft.comments.length > 0 && !showSummary && (
                <Button
                  variant="ghost"
                  onClick={generateSummary}
                  disabled={summaryLoading}
                >
                  <Sparkles size={14} />
                  {summaryLoading ? "Summarizing..." : "Summarize comments"}
                </Button>
              )}
            </div>
            {showSummary && (
              <div className="p-3 bg-accent/20 border-l-2 border-accent rounded-r-lg text-sm mb-3">
                <div className="font-bold flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Sparkles size={14} />
                    AI Summary
                  </span>
                  <button
                    onClick={() => setShowSummary(false)}
                    className="text-xs text-textSecondary hover:text-textPrimary"
                  >
                    <X size={14} />
                  </button>
                </div>
                <p className="text-xs mt-1">{summaryText}</p>
              </div>
            )}
            {draft.comments.map((c) => (
              <div key={c.id} className="flex gap-2 mb-3 group">
                <Avatar user={{ name: c.user_name }} />
                <div className="bg-panelAlt rounded-lg p-2 flex-1">
                  <div className="text-xs font-bold flex items-center justify-between">
                    <span>
                      {c.user_name}{" "}
                      <span className="font-normal text-textSecondary ml-1">
                        {new Date(c.created_at).toLocaleString()}
                      </span>
                    </span>
                    <button
                      onClick={() => deleteComment(board.id, card.id, c.id)}
                      className="opacity-0 group-hover:opacity-100 text-danger"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="text-sm mt-1">{c.text}</div>
                </div>
              </div>
            ))}
            <div className="flex gap-2">
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                placeholder="Write a comment..."
                className="flex-1 h-9 px-3 bg-panelAlt border border-border rounded-lg text-sm"
              />
              <Button onClick={handleAddComment}>
                <Send size={14} />
              </Button>
            </div>
          </div>

          <aside className="space-y-4">
            <div>
              <label className="text-xs font-bold text-textSecondary flex items-center gap-1.5">
                Due date
                {!isCreator && (
                  <Lock size={11} className="text-textSecondary/50" />
                )}
              </label>
              <input
                type="date"
                value={draft.due_date || ""}
                onChange={(e) => save({ due_date: e.target.value })}
                disabled={!isCreator}
                className={cx(
                  "w-full h-9 mt-1 px-2 bg-panelAlt border border-border rounded-lg text-xs",
                  !isCreator && "cursor-not-allowed opacity-60",
                )}
              />
            </div>
            <div className="relative">
              <label className="text-xs font-bold text-textSecondary flex items-center gap-1.5">
                Assignees
                {!isCreator && (
                  <Lock size={11} className="text-textSecondary/50" />
                )}
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5 items-center">
                {draft.assignees.map((u) => (
                  <span
                    key={u.id}
                    className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full text-xs bg-accent/40 border border-accent font-semibold"
                  >
                    <Avatar user={u} />
                    {u.name.split(" ")[0]}
                    {isCreator && (
                      <button
                        onClick={() => removeAssignee(board.id, card.id, u.id)}
                      >
                        <X size={11} />
                      </button>
                    )}
                  </span>
                ))}
                {isCreator && (
                  <button
                    onClick={() => {
                      if (!assigneePopup) fetchWorkspaceMembers();
                      setAssigneePopup(!assigneePopup);
                    }}
                    className="w-7 h-7 rounded-full border border-dashed border-textSecondary/50 flex items-center justify-center hover:bg-panelAlt"
                  >
                    <Plus size={14} className="text-textSecondary" />
                  </button>
                )}
              </div>
              {draft.assignees.length === 0 && !assigneePopup && (
                <p className="text-[11px] text-textSecondary mt-1.5 italic">
                  No one assigned yet
                </p>
              )}
              {isCreator && assigneePopup && (
                <div className="absolute z-20 mt-2 w-64 bg-panel border border-border rounded-lg shadow-large p-3 max-h-64 overflow-y-auto">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold">Assign a member</span>
                    <button onClick={() => setAssigneePopup(false)}>
                      <X size={13} className="text-textSecondary" />
                    </button>
                  </div>
                  {workspaceMembers.length === 0 && (
                    <p className="text-[11px] text-textSecondary italic py-2">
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
                          onClick={() => {
                            if (!alreadyAssigned) {
                              addAssignee(board.id, card.id, m.id);
                            }
                            setAssigneePopup(false);
                          }}
                          disabled={alreadyAssigned}
                          className={cx(
                            "w-full flex items-center gap-2 p-2 rounded-lg text-left transition-colors",
                            alreadyAssigned
                              ? "opacity-50 cursor-not-allowed"
                              : "hover:bg-panelAlt",
                          )}
                        >
                          <Avatar user={m} />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-semibold truncate">
                              {m.name}
                            </div>
                            <div className="text-[10px] text-textSecondary truncate">
                              {m.email}
                            </div>
                          </div>
                          {alreadyAssigned && (
                            <span className="text-[9px] font-bold text-success shrink-0">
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
            <div>
              <label className="text-xs font-bold text-textSecondary">
                Time tracking
              </label>
              <div className="bg-panelAlt rounded-lg p-3 mt-1">
                <div className="font-mono font-bold text-lg">
                  {Math.floor((draft.time_logged_minutes || 0) / 60)}h{" "}
                  {(draft.time_logged_minutes || 0) % 60}m
                </div>
                {activeTimer?.cardId === card.id ? (
                  <Button
                    variant="outline"
                    className="w-full mt-2"
                    onClick={() => {
                      logTime(board.id, card.id, Math.floor(elapsed / 60));
                      setTimer(null);
                    }}
                  >
                    <Square size={13} />
                    Stop timer
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full mt-2"
                    onClick={startTimer}
                  >
                    <Play size={13} />
                    Start timer
                  </Button>
                )}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-textSecondary flex items-center gap-1.5">
                Labels
                {!isCreator && (
                  <Lock size={11} className="text-textSecondary/50" />
                )}
              </label>
              <div className="flex flex-wrap gap-1 mt-2">
                {draft.labels.map((l) => (
                  <span
                    key={l.id}
                    className="flex items-center gap-1 text-[10px] px-2 py-1 rounded-full border bg-accent border-accent font-semibold"
                  >
                    {l.label}
                    {isCreator && (
                      <button
                        onClick={() => deleteLabel(board.id, card.id, l.id)}
                      >
                        <X size={10} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {isCreator && (
                <div className="flex gap-2 mt-2">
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
                    className="flex-1 h-8 px-2 bg-panelAlt border border-border rounded text-xs"
                  />
                </div>
              )}
            </div>
          </aside>
        </div>
        {isCreator &&
          (confirmDelete ? (
            <div className="mt-6 p-3 bg-danger/10 rounded-lg flex items-center justify-between text-sm">
              <span>Delete this card permanently?</span>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
                <Button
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
            <button
              onClick={() => setConfirmDelete(true)}
              className="mt-7 text-xs text-danger flex items-center gap-1 hover:underline"
            >
              <Trash2 size={13} />
              Delete card
            </button>
          ))}
      </div>
    </Modal>
  );
}
