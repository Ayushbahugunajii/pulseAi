import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import {
  Sparkles,
  PlusCircle,
  ArrowRightCircle,
  Edit2,
  Trash2,
  CheckCircle2,
  ListPlus,
  Loader2,
  CheckCheck,
  Check,
} from "lucide-react";

export default function BoardAiPreviewModal({
  open,
  onClose,
  prompt,
  summary,
  actions = [],
  onApply,
  applying = false,
}) {
  const [selectedIds, setSelectedIds] = useState(() =>
    new Set(actions.map((a) => a.id))
  );

  // Update selected if actions change
  useEffect(() => {
    setSelectedIds(new Set(actions.map((a) => a.id)));
  }, [actions]);

  if (!open) return null;

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === actions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(actions.map((a) => a.id)));
    }
  };

  const handleApply = () => {
    const selectedActions = actions.filter((a) => selectedIds.has(a.id));
    onApply(selectedActions);
  };

  const renderActionIcon = (type) => {
    switch (type) {
      case "add_card":
        return <PlusCircle size={16} className="text-emerald-500 shrink-0" />;
      case "add_list":
        return <ListPlus size={16} className="text-emerald-500 shrink-0" />;
      case "move_card":
        return <ArrowRightCircle size={16} className="text-sky-500 shrink-0" />;
      case "update_card":
        return <CheckCircle2 size={16} className="text-amber-500 shrink-0" />;
      case "rename_list":
      case "rename_board":
        return <Edit2 size={16} className="text-indigo-400 shrink-0" />;
      case "delete_card":
      case "delete_list":
        return <Trash2 size={16} className="text-rose-500 shrink-0" />;
      default:
        return <Sparkles size={16} className="text-accent shrink-0" />;
    }
  };

  const renderActionBadge = (type) => {
    const map = {
      add_card: { label: "Add Card", bg: "bg-emerald-500/15 text-emerald-400" },
      add_list: { label: "New List", bg: "bg-emerald-500/15 text-emerald-400" },
      move_card: { label: "Move Card", bg: "bg-sky-500/15 text-sky-400" },
      update_card: { label: "Update Card", bg: "bg-amber-500/15 text-amber-400" },
      rename_list: { label: "Rename List", bg: "bg-indigo-500/15 text-indigo-400" },
      rename_board: { label: "Rename Board", bg: "bg-indigo-500/15 text-indigo-400" },
      delete_card: { label: "Delete Card", bg: "bg-rose-500/15 text-rose-400" },
      delete_list: { label: "Delete List", bg: "bg-rose-500/15 text-rose-400" },
    };
    const info = map[type] || { label: type, bg: "bg-accent/15 text-accent" };
    return (
      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${info.bg}`}>
        {info.label}
      </span>
    );
  };

  const renderActionContent = (action) => {
    switch (action.type) {
      case "add_card":
        return (
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm text-textPrimary">
                {action.title}
              </span>
              {action.list_name && (
                <span className="text-xs text-textSecondary bg-nested px-2 py-0.5 rounded">
                  to {action.list_name}
                </span>
              )}
            </div>
            {action.description && (
              <p className="text-xs text-textSecondary mt-0.5 line-clamp-2">
                {action.description}
              </p>
            )}
            {action.checklist?.length > 0 && (
              <div className="mt-1 flex items-center gap-1.5 text-xs text-textSecondary">
                <CheckCheck size={13} className="text-accent" />
                <span>{action.checklist.length} checklist items</span>
              </div>
            )}
          </div>
        );

      case "add_list":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-sm text-textPrimary">
              "{action.name}"
            </span>
            <span className="text-xs text-textSecondary ml-2">new column</span>
          </div>
        );

      case "move_card":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-sm text-textPrimary">
              {action.card_title}
            </span>
            <span className="text-xs text-textSecondary mx-2">→</span>
            <span className="text-xs font-medium text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">
              {action.target_list_name || "target list"}
            </span>
          </div>
        );

      case "update_card":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-sm text-textPrimary">
              {action.card_title}
            </span>
            {action.title && (
              <p className="text-xs text-textSecondary mt-0.5">
                New title: <span className="text-textPrimary">{action.title}</span>
              </p>
            )}
            {action.description !== undefined && (
              <p className="text-xs text-textSecondary mt-0.5 line-clamp-1">
                Description: {action.description || "(cleared)"}
              </p>
            )}
            {typeof action.is_completed === "boolean" && (
              <p className="text-xs text-textSecondary mt-0.5">
                Status: {action.is_completed ? "Completed" : "Incomplete"}
              </p>
            )}
          </div>
        );

      case "rename_list":
        return (
          <div className="flex-1 min-w-0">
            <span className="text-xs text-textSecondary line-through mr-1">
              {action.old_name || "List"}
            </span>
            <span className="font-semibold text-sm text-textPrimary">
              "{action.name}"
            </span>
          </div>
        );

      case "rename_board":
        return (
          <div className="flex-1 min-w-0">
            <span className="text-xs text-textSecondary mr-1">New board name:</span>
            <span className="font-semibold text-sm text-textPrimary">
              "{action.name}"
            </span>
          </div>
        );

      case "delete_card":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-sm text-rose-300">
              {action.card_title}
            </span>
            <span className="text-xs text-textSecondary ml-2">will be deleted</span>
          </div>
        );

      case "delete_list":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-sm text-rose-300">
              "{action.name}"
            </span>
            <span className="text-xs text-textSecondary ml-2">
              column and all its tasks will be removed
            </span>
          </div>
        );

      default:
        return (
          <span className="text-sm text-textPrimary">
            {action.title || action.name || JSON.stringify(action)}
          </span>
        );
    }
  };

  const hasActions = actions.length > 0;

  return (
    <Modal
      title="Ask Pulse: Preview Changes"
      onClose={() => !applying && onClose()}
      width="max-w-2xl"
    >
      <div className="p-5 space-y-4 max-h-[80vh] flex flex-col">
        {/* User Prompt banner */}
        <div className="bg-panelAlt rounded-lg p-3 border border-border flex items-start gap-3">
          <div className="w-7 h-7 rounded-lg bg-accent/15 flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles size={15} className="text-accent" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs uppercase tracking-wider font-semibold text-textSecondary">
              Your Request
            </div>
            <p className="text-sm font-medium text-textPrimary mt-0.5">
              "{prompt}"
            </p>
          </div>
        </div>

        {/* AI Summary note */}
        {summary && (
          <div className="bg-nested/60 border border-border/80 rounded-lg p-3.5 text-sm text-textPrimary leading-relaxed">
            <span className="font-semibold text-accent mr-1.5">Pulse Plan:</span>
            {summary}
          </div>
        )}

        {/* Changes section */}
        {hasActions ? (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="flex items-center justify-between py-1 mb-2">
              <span className="text-xs font-semibold text-textSecondary uppercase tracking-wider">
                Proposed Changes ({selectedIds.size}/{actions.length})
              </span>
              <button
                type="button"
                onClick={toggleAll}
                className="text-xs text-accent hover:underline font-medium"
              >
                {selectedIds.size === actions.length
                  ? "Deselect all"
                  : "Select all"}
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 pr-1 max-h-72">
              {actions.map((action) => {
                const isSelected = selectedIds.has(action.id);
                return (
                  <div
                    key={action.id}
                    onClick={() => toggleSelect(action.id)}
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer select-none ${
                      isSelected
                        ? "bg-panelAlt border-accent/40 shadow-sm"
                        : "bg-panel border-border/60 opacity-60 hover:opacity-85"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded mt-0.5 border flex items-center justify-center transition-colors ${
                        isSelected
                          ? "bg-accent border-accent text-textPrimary"
                          : "border-textSecondary/50 bg-panelAlt"
                      }`}
                    >
                      {isSelected && <Check size={13} strokeWidth={3} />}
                    </div>

                    <div className="mt-0.5">{renderActionIcon(action.type)}</div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {renderActionBadge(action.type)}
                      </div>
                      {renderActionContent(action)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-textSecondary space-y-2">
            <Sparkles size={28} className="mx-auto text-textSecondary/60" />
            <p className="text-sm">
              No specific modifications were identified. Try rephrasing your request (e.g. "Add a QA list with 2 bug tasks" or "Move task X to Done").
            </p>
          </div>
        )}

        {/* Modal actions */}
        <div className="flex items-center justify-between pt-3 border-t border-border mt-2">
          <span className="text-xs text-textSecondary">
            {hasActions
              ? `${selectedIds.size} change(s) will be applied`
              : "No changes to apply"}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={applying}
            >
              Cancel
            </Button>
            {hasActions && (
              <Button
                onClick={handleApply}
                disabled={applying || selectedIds.size === 0}
              >
                {applying ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Applying...
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    Apply {selectedIds.size} Change{selectedIds.size === 1 ? "" : "s"}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
