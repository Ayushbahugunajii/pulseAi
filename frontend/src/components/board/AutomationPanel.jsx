import { useState } from "react";
import { X, Plus, Lock } from "lucide-react";
import { cx } from "@/lib/utils";
import Button from "@/components/ui/Button";
import { usePulseStore } from "@/store/usePulseStore";

function Rule({ trigger, action, active, setActive }) {
  return (
    <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] leading-[16px] font-semibold uppercase tracking-wide text-textSecondary">
          IF / THEN
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={active}
          aria-label={`Toggle rule: ${trigger}`}
          onClick={() => setActive(!active)}
          className="min-w-[48px] min-h-[44px] flex items-center justify-end cursor-pointer"
        >
          <span
            className={cx(
              "w-[46px] h-[28px] rounded-full p-[3px] hig-transition flex items-center",
              active ? "bg-success" : "bg-nested",
            )}
          >
            <span
              className={cx(
                "block w-[22px] h-[22px] rounded-full bg-white shadow-soft hig-transition",
                active ? "translate-x-[18px]" : "translate-x-0",
              )}
            />
          </span>
        </button>
      </div>
      <div className="text-[15px] leading-[20px] text-textPrimary">
        <strong className="font-semibold">If</strong> {trigger}
      </div>
      <div className="text-[15px] leading-[20px] text-textPrimary mt-1">
        <strong className="font-semibold">Then</strong> {action}
      </div>
      <span className="inline-block text-[12px] leading-[16px] font-medium bg-accentTint text-accent rounded-full px-2.5 py-0.5 mt-3">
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
      className="fixed inset-0 z-40 bg-black/35 dark:bg-black/60"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass absolute top-0 right-0 h-full w-full max-w-md rounded-l-[20px] animate-slide-in flex flex-col"
      >
        <div className="p-5 border-b border-border flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] leading-[22px] font-semibold text-textPrimary">
                Automation
              </h2>
              {!plan?.is_premium && (
                <span className="text-[12px] leading-[16px] bg-panel border border-border px-2.5 py-0.5 rounded-full text-textSecondary font-semibold">
                  {rules.length}/2 rules
                </span>
              )}
            </div>
            <p className="text-[13px] leading-[18px] text-textSecondary mt-0.5">
              Let routine work take care of itself.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close automation panel"
            className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-nested hig-transition cursor-pointer"
          >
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
            type="button"
            onClick={handleNewRuleClick}
            className={cx(
              "w-full min-h-[44px] border rounded-full px-4 text-[15px] leading-[20px] font-semibold hig-transition flex items-center justify-center gap-2 cursor-pointer",
              isFreeAtLimit
                ? "border-accent/30 bg-accentTint text-accent hover:bg-accent/20"
                : "border-dashed border-border bg-panel hover:bg-panelAlt text-textPrimary",
            )}
          >
            {isFreeAtLimit ? (
              <>
                <Lock size={15} />
                Unlock unlimited rules with Pro
              </>
            ) : (
              <>
                <Plus size={16} />
                New rule
              </>
            )}
          </button>

          {newRule && !isFreeAtLimit && (
            <div className="bg-panel p-4 rounded-[14px] space-y-3 border border-border">
              <div>
                <label className="block text-[13px] leading-[18px] font-medium text-textPrimary mb-1">
                  When this happens:
                </label>
                <select
                  value={triggerInput}
                  onChange={(e) => setTriggerInput(e.target.value)}
                  className="w-full min-h-[44px] border border-border rounded-[10px] bg-panelAlt px-3 text-[15px] leading-[20px] text-textPrimary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                >
                  <option value="When a card moves">When a card moves</option>
                  <option value="When due date approaches">
                    When due date approaches
                  </option>
                  <option value="When a card is created">
                    When a card is created
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] leading-[18px] font-medium text-textPrimary mb-1">
                  Perform this action:
                </label>
                <select
                  value={actionInput}
                  onChange={(e) => setActionInput(e.target.value)}
                  className="w-full min-h-[44px] border border-border rounded-[10px] bg-panelAlt px-3 text-[15px] leading-[20px] text-textPrimary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                >
                  <option value="Notify assignee">Notify assignee</option>
                  <option value="Mark checklist complete">
                    Mark checklist complete
                  </option>
                  <option value="Move card to list">Move card to list</option>
                </select>
              </div>
              <div className="flex gap-2 pt-1">
                <Button type="button" onClick={handleSaveRule} className="flex-1">
                  Save rule
                </Button>
                <Button
                  type="button"
                  variant="secondary"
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
