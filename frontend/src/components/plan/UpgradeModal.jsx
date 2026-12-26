import { Crown, Check, X, Sparkles, Lock, AlertCircle } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { usePulseStore } from "@/store/usePulseStore";
import { cx } from "@/lib/utils";

export default function UpgradeModal() {
  const {
    upgradeModalOpen,
    upgradeHeadline,
    closeUpgradeModal,
    openActivationModal,
    plan,
  } = usePulseStore();

  if (!upgradeModalOpen) return null;

  const isPremium = Boolean(plan?.is_premium);
  const currentPlan = plan?.plan || "free";

  const comparisonRows = [
    {
      feature: "Boards per workspace",
      free: "3 boards",
      premium: "Unlimited",
    },
    {
      feature: "Workspace members",
      free: "Up to 5",
      premium: "Unlimited",
    },
    {
      feature: "AI subtasks & comment summaries",
      free: "5 / day",
      premium: "100 / day",
    },
    {
      feature: "AI board generation",
      free: "2 total",
      premium: "Unlimited",
    },
    {
      feature: "Time tracking",
      free: true,
      premium: true,
    },
    {
      feature: "Timeline & Workload views",
      free: true,
      premium: true,
    },
    {
      feature: "Views (Burndown & Dependencies)",
      free: false,
      premium: true,
    },
    {
      feature: "AI Pre-built Task Lists (Create+)",
      free: false,
      premium: true,
    },
    {
      feature: "AI Auto-suggestions (Boards, Lists, Tasks)",
      free: true,
      premium: true,
    },
    {
      feature: "Analytics & Progress metrics",
      free: true,
      premium: true,
    },
    {
      feature: "Export board to CSV",
      free: false,
      premium: true,
    },
    {
      feature: "Project templates",
      free: "First 4 free",
      premium: "All templates",
    },
    {
      feature: "Automation rules",
      free: "2 rules",
      premium: "Unlimited",
    },
    {
      feature: "Board colours & custom hex",
      free: "5 presets",
      premium: "Full palette + hex",
    },
    {
      feature: "Ask Pulse AI Assistant",
      free: true,
      premium: true,
    },
    {
      feature: "Sipper Chat & Manual Groups",
      free: true,
      premium: true,
    },
    {
      feature: "Auto Sipper Board Channel & Member Sync",
      free: false,
      premium: true,
    },
    {
      feature: "Activity history & logs",
      free: "Last 3 events",
      premium: "Full audit trail + CSV",
    },
    {
      feature: "AI weekly report",
      free: false,
      premium: true,
    },
  ];

  return (
    <Modal
      title="Plans & Pricing"
      onClose={closeUpgradeModal}
      width="max-w-4xl"
    >
      <div className="max-h-[82vh] overflow-y-auto p-5 md:p-6 space-y-6">
        {upgradeHeadline && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 flex items-start gap-3">
            <AlertCircle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-textPrimary">
                {upgradeHeadline}
              </div>
              <div className="text-xs text-textSecondary mt-0.5">
                Upgrade to Premium to remove limits and unlock all pro features.
              </div>
            </div>
          </div>
        )}

        {/* 3 Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {/* FREE */}
          <div
            className={cx(
              "rounded-[14px] border p-5 flex flex-col justify-between hig-transition bg-panel",
              !isPremium
                ? "border-accent ring-2 ring-accent/20"
                : "border-border",
            )}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary">
                  Free
                </h3>
                {!isPremium && (
                  <span className="text-[12px] leading-[16px] font-semibold bg-nested px-2.5 py-0.5 rounded-full text-textSecondary">
                    Current plan
                  </span>
                )}
              </div>
              <div className="mb-3">
                <span className="text-[28px] leading-[34px] font-bold tracking-tight text-textPrimary">
                  ₹0
                </span>
                <span className="text-[13px] leading-[18px] text-textSecondary ml-1">
                  / month
                </span>
              </div>
              <p className="text-[13px] leading-[18px] text-textSecondary mb-4">
                Essential project tracking for individuals and small tests.
              </p>
              <ul className="text-[13px] leading-[18px] space-y-2 text-textSecondary mb-6">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>3 boards per workspace</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Up to 5 workspace members</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>5 AI subtasks & summaries/day</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Kanban & Workload views</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Time tracking (always free)</span>
                </li>
              </ul>
            </div>
            <Button
              variant="secondary"
              disabled={!isPremium}
              className="w-full"
            >
              {!isPremium ? "Active" : "Downgrade"}
            </Button>
          </div>

          {/* MONTHLY */}
          <div
            className={cx(
              "rounded-[14px] border p-5 flex flex-col justify-between hig-transition bg-panel",
              isPremium && currentPlan === "monthly"
                ? "border-accent ring-2 ring-accent/20"
                : "border-border",
            )}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-[17px] leading-[22px] font-semibold text-textPrimary">
                  <Crown size={16} className="text-textPrimary" />
                  <span>Monthly</span>
                </div>
                {isPremium && currentPlan === "monthly" && (
                  <span className="text-[12px] leading-[16px] font-semibold bg-accentTint text-accent px-2.5 py-0.5 rounded-full">
                    Current plan
                  </span>
                )}
              </div>
              <div className="mb-3">
                <span className="text-[28px] leading-[34px] font-bold tracking-tight text-textPrimary">
                  ₹299
                </span>
                <span className="text-[13px] leading-[18px] text-textSecondary ml-1">
                  / month
                </span>
              </div>
              <p className="text-[13px] leading-[18px] text-textSecondary mb-4">
                Full power and unlimited collaboration for growing projects.
              </p>
              <ul className="text-[13px] leading-[18px] space-y-2 text-textSecondary mb-6">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span className="font-medium text-textPrimary">
                    Unlimited boards & members
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>100 AI subtasks & summaries/day</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Timeline, Burndown & Dependencies</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Advanced Analytics & Velocity</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>AI Weekly Executive Reports</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Activity History & Audit Logs</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Board export to CSV</span>
                </li>
              </ul>
            </div>
            <Button
              variant={
                isPremium && currentPlan === "monthly" ? "secondary" : "primary"
              }
              onClick={() => openActivationModal("monthly")}
              disabled={isPremium && currentPlan === "monthly"}
              className="w-full"
            >
              {isPremium && currentPlan === "monthly"
                ? "Active Plan"
                : "Choose Monthly"}
            </Button>
          </div>

          {/* YEARLY */}
          <div
            className={cx(
              "rounded-[14px] border p-5 flex flex-col justify-between hig-transition relative overflow-hidden bg-panel",
              isPremium && currentPlan === "yearly"
                ? "border-accent ring-2 ring-accent/20"
                : "border-accent shadow-medium",
            )}
          >
            <div className="absolute top-3 right-3 flex items-center gap-1">
              <span className="bg-success text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
                Save ~64%
              </span>
              <span className="bg-btnBg text-btnFg text-[11px] font-semibold px-2 py-0.5 rounded-full">
                Best value
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[17px] leading-[22px] font-semibold text-textPrimary mb-2 mt-4 sm:mt-0">
                <Crown size={16} className="text-textPrimary" />
                <span>Yearly</span>
              </div>
              <div className="mb-1">
                <span className="text-[28px] leading-[34px] font-bold tracking-tight text-textPrimary">
                  ₹1,299
                </span>
                <span className="text-[13px] leading-[18px] text-textSecondary ml-1">
                  / year
                </span>
              </div>
              <div className="text-[12px] leading-[16px] text-textPrimary font-semibold mb-3">
                About ₹108/month
              </div>
              <p className="text-[13px] leading-[18px] text-textSecondary mb-4">
                Maximum savings with uninterrupted access to all premium features.
              </p>
              <ul className="text-[13px] leading-[18px] space-y-2 text-textSecondary mb-6">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span className="font-medium text-textPrimary">
                    All Monthly features included
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Unlimited boards & members</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Unlimited AI board generations</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-success shrink-0" />
                  <span>Full color palette & custom hex</span>
                </li>
              </ul>
            </div>
            <Button
              variant={
                isPremium && currentPlan === "yearly" ? "secondary" : "primary"
              }
              onClick={() => openActivationModal("yearly")}
              disabled={isPremium && currentPlan === "yearly"}
              className="w-full"
            >
              {isPremium && currentPlan === "yearly"
                ? "Active Plan"
                : "Choose Yearly"}
            </Button>
          </div>
        </div>

        {/* Feature Comparison Table */}
        <div className="bg-panel border border-border rounded-[14px] overflow-hidden mt-6 shadow-soft">
          <div className="bg-panelAlt px-4 py-3 border-b border-border flex items-center justify-between">
            <h4 className="text-[12px] leading-[16px] uppercase font-semibold tracking-wider text-textSecondary">
              Detailed Feature Comparison
            </h4>
            <span className="text-[12px] leading-[16px] text-textSecondary">
              Monthly & Yearly have identical features
            </span>
          </div>
          <div className="divide-y divide-border text-[13px] leading-[18px]">
            {comparisonRows.map((row, i) => (
              <div
                key={i}
                className="grid grid-cols-12 px-4 py-2.5 items-center hover:bg-panelAlt hig-transition"
              >
                <div className="col-span-6 font-medium text-textPrimary">
                  {row.feature}
                </div>
                {row.status ? (
                  <div className="col-span-6 text-right">
                    <span className="inline-block bg-nested text-textSecondary text-[12px] font-semibold px-2.5 py-0.5 rounded-full">
                      {row.status}
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="col-span-3 text-center text-textSecondary">
                      {row.free === true ? (
                        <Check size={14} className="text-success inline" />
                      ) : row.free === false ? (
                        <Lock size={13} className="text-textSecondary inline" />
                      ) : (
                        row.free
                      )}
                    </div>
                    <div className="col-span-3 text-center font-semibold text-textPrimary">
                      {row.premium === true ? (
                        <Check size={14} className="text-success inline" />
                      ) : row.premium === false ? (
                        <X size={14} className="text-danger inline" />
                      ) : (
                        row.premium
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
