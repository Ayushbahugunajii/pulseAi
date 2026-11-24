import { useState } from "react";
import { X, Plus, Lock } from "lucide-react";
import { cx } from "@/lib/utils";
import Button from "@/components/ui/Button";
import { usePulseStore } from "@/store/usePulseStore";

function Rule({ trigger, action, active, setActive }) {
  return (
    <div className="border border-border rounded-lg p-3">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold uppercase tracking-wide text-textSecondary">
          IF / THEN
        </span>
        <button
          onClick={() => setActive(!active)}
          className={cx(
            "w-9 h-5 rounded-full p-0.5 transition-colors",
            active ? "bg-success" : "bg-nested",
          )}
        >
          <span
            className={cx(
              "block w-4 h-4 rounded-full bg-panel transition-transform",
              active && "translate-x-4",
            )}
          />
        </button>
      </div>
      <div className="text-sm">
        <b>If</b> {trigger}
      </div>
      <div className="text-sm mt-1">
        <b>Then</b> {action}
      </div>
      <span className="inline-block text-[10px] bg-accent/40 rounded px-1.5 py-0.5 mt-3">
        Cross-board
      </span>
    </div>
  );
}

export default function AutomationPanel({ onClose }) {
  const { plan, openUpgradeModal } = usePulseStore();
  const [rules, setRules] = useState([
    {
      id: "r1",
      trigger: "Card moved to Done",
      action: "Mark checklist complete",
      active: true,
    },
    {
      id: "r2",
      trigger: "Due date is approaching",
      action: "Notify assignee",
      active: true,
    },
  ]);
  const [newRule, setNewRule] = useState(false);
  const [triggerInput, setTriggerInput] = useState("When a card moves");
  const [actionInput, setActionInput] = useState("Notify assignee");

  const isFreeAtLimit = !plan?.is_premium && rules.length >= 2;

  const handleNewRuleClick = () => {
    if (isFreeAtLimit) {
      openUpgradeModal(
        "You've reached the limit of 2 automation rules on the Free plan. Upgrade for unlimited automations.",
      );
      return;
    }
    setNewRule(!newRule);
  };

  const handleSaveRule = () => {
    if (isFreeAtLimit) {
      openUpgradeModal(
        "You've reached the limit of 2 automation rules on the Free plan. Upgrade for unlimited automations.",
      );
      return;
    }
    setRules((prev) => [
      ...prev,
      {
        id: `r_${Date.now()}`,
        trigger: triggerInput,
        action: actionInput,
        active: true,
      },
    ]);
    setNewRule(false);
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-textPrimary/20 overlay-x-auto"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="absolute top-0 right-0 h-full w-full max-w-md bg-panel shadow-large animate-slide-in flex flex-col"
      >
        <div className="p-5 border-b border-border flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-lg">Automation</h2>
              {!plan?.is_premium && (
                <span className="text-[10px] bg-nested border border-border px-2 py-0.5 rounded-full text-textSecondary font-semibold">
                  {rules.length}/2 rules
                </span>
              )}
            </div>
            <p className="text-xs text-textSecondary mt-1">
              Let routine work take care of itself.
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-nested">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-3 flex-1 overflow-y-auto">
          {rules.map((rule) => (
            <Rule
              key={rule.id}
              trigger={rule.trigger}
              action={rule.action}
              active={rule.active}
              setActive={(newVal) =>
                setRules((prev) =>
                  prev.map((r) =>
                    r.id === rule.id ? { ...r, active: newVal } : r,
                  ),
                )
              }
            />
          ))}

          <button
            onClick={handleNewRuleClick}
            className={cx(
              "w-full border rounded-lg p-3 text-sm font-semibold transition-colors flex items-center justify-center gap-2",
              isFreeAtLimit
                ? "border-accent/40 bg-accent/5 text-accent hover:bg-accent/10"
                : "border-dashed border-textSecondary/40 hover:bg-nested text-textPrimary",
            )}
          >
            {isFreeAtLimit ? (
              <>
                <Lock size={15} />
                Unlock unlimited rules with Premium
              </>
            ) : (
              <>
                <Plus size={15} />
                New rule
              </>
            )}
          </button>

          {newRule && !isFreeAtLimit && (
            <div className="bg-panelAlt p-3 rounded-lg space-y-2 border border-border">
              <label className="text-xs font-semibold text-textSecondary">
                When this happens:
              </label>
              <select
                value={triggerInput}
                onChange={(e) => setTriggerInput(e.target.value)}
                className="w-full h-9 border border-border rounded bg-panel px-2 text-sm outline-none"
              >
                <option value="When a card moves">When a card moves</option>
                <option value="When due date approaches">When due date approaches</option>
                <option value="When a card is created">When a card is created</option>
              </select>
              <label className="text-xs font-semibold text-textSecondary">
                Perform this action:
              </label>
              <select
                value={actionInput}
                onChange={(e) => setActionInput(e.target.value)}
                className="w-full h-9 border border-border rounded bg-panel px-2 text-sm outline-none"
              >
                <option value="Notify assignee">Notify assignee</option>
                <option value="Mark checklist complete">Mark checklist complete</option>
                <option value="Move card to list">Move card to list</option>
              </select>
              <div className="flex gap-2 pt-1">
                <Button onClick={handleSaveRule} className="flex-1">
                  Save rule
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setNewRule(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
