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
  const [selectedIds, setSelectedIds] = useState(
    () => new Set(actions.map((a) => a.id)),
  );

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
        return <PlusCircle size={16} className="text-success shrink-0" />;
      case "add_list":
        return <ListPlus size={16} className="text-success shrink-0" />;
      case "move_card":
        return <ArrowRightCircle size={16} className="text-accent shrink-0" />;
      case "update_card":
        return <CheckCircle2 size={16} className="text-accent shrink-0" />;
      case "rename_list":
      case "rename_board":
        return <Edit2 size={16} className="text-accent shrink-0" />;
      case "delete_card":
      case "delete_list":
        return <Trash2 size={16} className="text-danger shrink-0" />;
      default:
        return <Sparkles size={16} className="text-accent shrink-0" />;
    }
  };

  const renderActionBadge = (type) => {
    const map = {
      add_card: { label: "Add Card", bg: "bg-success/15 text-success" },
      add_list: { label: "New List", bg: "bg-success/15 text-success" },
      move_card: { label: "Move Card", bg: "bg-accentTint text-accent" },
      update_card: { label: "Update Card", bg: "bg-accentTint text-accent" },
      rename_list: { label: "Rename List", bg: "bg-accentTint text-accent" },
      rename_board: { label: "Rename Board", bg: "bg-accentTint text-accent" },
      delete_card: { label: "Delete Card", bg: "bg-danger/10 text-danger" },
      delete_list: { label: "Delete List", bg: "bg-danger/10 text-danger" },
    };
    const info = map[type] || { label: type, bg: "bg-accentTint text-accent" };
    return (
      <span
        className={`text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full ${info.bg}`}
      >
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
              <span className="font-semibold text-[15px] leading-[20px] text-textPrimary">
                {action.title}
              </span>
              {action.list_name && (
                <span className="text-[12px] leading-[16px] text-textSecondary bg-panelAlt px-2 py-0.5 rounded-full">
                  to {action.list_name}
                </span>
              )}
            </div>
            {action.description && (
              <p className="text-[13px] leading-[18px] text-textSecondary mt-0.5 line-clamp-2">
                {action.description}
              </p>
            )}
            {action.checklist?.length > 0 && (
              <div className="mt-1 flex items-center gap-1.5 text-[12px] leading-[16px] text-textSecondary">
                <CheckCheck size={13} className="text-accent" />
                <span>{action.checklist.length} checklist items</span>
              </div>
            )}
          </div>
        );

      case "add_list":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-[15px] leading-[20px] text-textPrimary">
              "{action.name}"
            </span>
            <span className="text-[13px] leading-[18px] text-textSecondary ml-2">
              new column
            </span>
          </div>
        );

      case "move_card":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-[15px] leading-[20px] text-textPrimary">
              {action.card_title}
            </span>
            <span className="text-[13px] leading-[18px] text-textSecondary mx-2">
              →
            </span>
            <span className="text-[12px] leading-[16px] font-semibold text-accent bg-accentTint px-2.5 py-0.5 rounded-full">
              {action.target_list_name || "target list"}
            </span>
          </div>
        );

      case "update_card":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-[15px] leading-[20px] text-textPrimary">
              {action.card_title}
            </span>
            {action.title && (
              <p className="text-[13px] leading-[18px] text-textSecondary mt-0.5">
                New title:{" "}
                <span className="text-textPrimary font-medium">
                  {action.title}
                </span>
              </p>
            )}
            {action.description !== undefined && (
              <p className="text-[13px] leading-[18px] text-textSecondary mt-0.5 line-clamp-1">
                Description: {action.description || "(cleared)"}
              </p>
            )}
            {typeof action.is_completed === "boolean" && (
              <p className="text-[13px] leading-[18px] text-textSecondary mt-0.5">
                Status: {action.is_completed ? "Completed" : "Incomplete"}
              </p>
            )}
          </div>
        );

      case "rename_list":
        return (
          <div className="flex-1 min-w-0">
            <span className="text-[13px] leading-[18px] text-textSecondary line-through mr-1.5">
              {action.old_name || "List"}
            </span>
            <span className="font-semibold text-[15px] leading-[20px] text-textPrimary">
              "{action.name}"
            </span>
          </div>
        );

      case "rename_board":
        return (
          <div className="flex-1 min-w-0">
            <span className="text-[13px] leading-[18px] text-textSecondary mr-1.5">
              New board name:
            </span>
            <span className="font-semibold text-[15px] leading-[20px] text-textPrimary">
              "{action.name}"
            </span>
          </div>
        );

      case "delete_card":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-[15px] leading-[20px] text-danger">
              {action.card_title}
            </span>
            <span className="text-[13px] leading-[18px] text-textSecondary ml-2">
              will be deleted
            </span>
          </div>
        );

      case "delete_list":
        return (
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-[15px] leading-[20px] text-danger">
              "{action.name}"
            </span>
            <span className="text-[13px] leading-[18px] text-textSecondary ml-2">
              column and all its tasks will be removed
            </span>
          </div>
        );

      default:
        return (
          <span className="text-[15px] leading-[20px] text-textPrimary">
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
      <div className="p-5 space-y-4">
        {/* User Prompt banner */}
        <div className="bg-panel rounded-[14px] p-3.5 border border-border flex items-start gap-3">
          <div className="w-8 h-8 rounded-[10px] bg-accentTint flex items-center justify-center shrink-0 mt-0.5 text-accent">
            <Sparkles size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] leading-[16px] uppercase tracking-wider font-semibold text-textSecondary">
              Your Request
            </div>
            <p className="text-[15px] leading-[20px] font-medium text-textPrimary mt-0.5">
              "{prompt}"
            </p>
          </div>
        </div>

        {/* AI Summary note */}
        {summary && (
          <div className="bg-panel border border-border rounded-[14px] p-3.5 text-[15px] leading-[20px] text-textPrimary">
            <span className="font-semibold text-accent mr-1.5">Pulse Plan:</span>
            {summary}
          </div>
        )}

        {/* Changes section */}
        {hasActions ? (
          <div className="flex flex-col">
            <div className="flex items-center justify-between py-1 mb-2">
              <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wider">
                Proposed Changes ({selectedIds.size}/{actions.length})
              </span>
              <button
                type="button"
                onClick={toggleAll}
                className="min-h-[44px] px-2 text-[13px] leading-[18px] text-accent hover:underline font-semibold cursor-pointer"
              >
                {selectedIds.size === actions.length
                  ? "Deselect all"
                  : "Select all"}
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 pr-1 max-h-72">
              {actions.map((action) => {
                const isSelected = selectedIds.has(action.id);
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => toggleSelect(action.id)}
                    className={`w-full text-left flex items-start gap-3 p-3.5 rounded-[14px] border hig-transition cursor-pointer select-none ${
                      isSelected
                        ? "bg-panel border-accent/40 shadow-soft"
                        : "bg-panelAlt border-border opacity-65 hover:opacity-90"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-[6px] mt-0.5 border flex items-center justify-center hig-transition shrink-0 ${
                        isSelected
                          ? "bg-accent border-accent text-accentFg"
                          : "border-textSecondary/50 bg-panel"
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
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-textSecondary space-y-2">
            <Sparkles size={28} className="mx-auto opacity-60" />
            <p className="text-[15px] leading-[20px]">
              No specific modifications were identified. Try rephrasing your
              request (e.g. "Add a QA list with 2 bug tasks" or "Move task X to
              Done").
            </p>
          </div>
        )}

        {/* Modal actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
          <span className="text-[13px] leading-[18px] text-textSecondary">
            {hasActions
              ? `${selectedIds.size} change(s) will be applied`
              : "No changes to apply"}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={applying}
            >
              Cancel
            </Button>
            {hasActions && (
              <Button
                type="button"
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
                    Apply {selectedIds.size} Change
                    {selectedIds.size === 1 ? "" : "s"}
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
