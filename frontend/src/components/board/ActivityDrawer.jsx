import { useState, useMemo } from "react";
import {
  X,
  History,
  Search,
  Crown,
  Clock,
  Sparkles,
  Zap,
  ArrowRight,
  CheckCircle2,
  Plus,
  Trash2,
  FileDown,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import Button from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { cx } from "@/lib/utils";

export default function ActivityDrawer({ boardId, boardName, isOpen, onClose }) {
  const { activities, plan, openUpgradeModal } = usePulseStore();
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  const isPremium = !!plan?.is_premium;

  const boardActivities = useMemo(() => {
    let list = (activities || []).filter(
      (a) => !a.boardId || a.boardId === boardId,
    );

    if (activeTab === "cards") {
      list = list.filter((a) => ["create", "delete", "edit"].includes(a.type));
    } else if (activeTab === "status") {
      list = list.filter((a) => ["move", "complete"].includes(a.type));
    } else if (activeTab === "time") {
      list = list.filter((a) => a.type === "time");
    } else if (activeTab === "ai") {
      list = list.filter((a) => a.type === "ai");
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.cardTitle?.toLowerCase().includes(q) ||
          a.details?.toLowerCase().includes(q) ||
          a.userName?.toLowerCase().includes(q),
      );
    }

    return list;
  }, [activities, boardId, activeTab, search]);

  const visibleActivities = isPremium
    ? boardActivities
    : boardActivities.slice(0, 3);

  const getActionBadge = (type) => {
    switch (type) {
      case "create":
        return {
          icon: Plus,
          label: "Created",
          color: "bg-success/15 text-success",
        };
      case "move":
        return {
          icon: ArrowRight,
          label: "Moved",
          color: "bg-accentTint text-accent",
        };
      case "complete":
        return {
          icon: CheckCircle2,
          label: "Completed",
          color: "bg-success/15 text-success",
        };
      case "time":
        return {
          icon: Clock,
          label: "Time Logged",
          color: "bg-accentTint text-accent",
        };
      case "ai":
        return {
          icon: Sparkles,
          label: "Pulse AI",
          color: "bg-accentTint text-accent",
        };
      case "delete":
        return {
          icon: Trash2,
          label: "Deleted",
          color: "bg-danger/10 text-danger",
        };
      default:
        return {
          icon: Zap,
          label: "Activity",
          color: "bg-accentTint text-accent",
        };
    }
  };

  const handleExportCsv = () => {
    if (!isPremium) {
      openUpgradeModal("Export full audit logs to CSV with Pulse Premium");
      return;
    }
    const headers = ["Timestamp", "User", "Action", "Card", "Details"];
    const rows = boardActivities.map((a) => [
      new Date(a.timestamp).toLocaleString(),
      `"${a.userName || "Team Member"}"`,
      `"${a.type || "action"}"`,
      `"${(a.cardTitle || "").replace(/"/g, '""')}"`,
      `"${(a.details || "").replace(/"/g, '""')}"`,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `activity_logs_${boardName || "board"}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      <div
        className="fixed inset-0 bg-black/35 dark:bg-black/60 hig-transition"
        onClick={onClose}
      />

      <div className="liquid-glass relative w-full max-w-md h-full rounded-l-[20px] flex flex-col z-10 animate-slide-in">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-accentTint flex items-center justify-center text-accent">
              <History size={18} />
            </div>
            <div>
              <h2 className="font-semibold text-[17px] leading-[22px] text-textPrimary">
                Activity History
              </h2>
              <span className="text-[12px] leading-[16px] text-textSecondary block">
                Audit trail for {boardName || "this board"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close activity drawer"
            className="w-11 h-11 -mr-2 rounded-full hover:bg-nested flex items-center justify-center text-textSecondary hover:text-textPrimary hig-transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 border-b border-border space-y-3">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-textSecondary pointer-events-none"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search logs by card, member, action..."
              className="w-full min-h-[44px] pl-10 pr-3 text-[13px] leading-[18px] bg-panel border border-border rounded-[10px] outline-none text-textPrimary placeholder:text-textSecondary focus:border-accent focus:ring-2 focus:ring-accent/30"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: "all", label: "All" },
              { id: "cards", label: "Cards" },
              { id: "status", label: "Status" },
              { id: "time", label: "Time Logged" },
              { id: "ai", label: "Pulse AI" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cx(
                  "min-h-[36px] px-3 rounded-full whitespace-nowrap text-[13px] leading-[18px] font-medium hig-transition cursor-pointer",
                  activeTab === tab.id
                    ? "bg-accent text-accentFg font-semibold"
                    : "bg-panel text-textSecondary hover:text-textPrimary",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {visibleActivities.length === 0 ? (
            <div className="py-12 text-center text-textSecondary text-[15px] leading-[20px]">
              <History size={28} className="mx-auto mb-2 opacity-40" />
              <p>No activity logs found for this filter.</p>
            </div>
          ) : (
            visibleActivities.map((act) => {
              const badge = getActionBadge(act.type);
              const BadgeIcon = badge.icon;
              return (
                <div
                  key={act.id}
                  className="p-3.5 bg-panel border border-border rounded-[14px] shadow-soft flex items-start gap-3"
                >
                  <Avatar user={{ name: act.userName || "User" }} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-[13px] leading-[18px] text-textPrimary truncate">
                        {act.userName || "Team Member"}
                      </span>
                      <span className="text-[12px] leading-[16px] text-textSecondary whitespace-nowrap shrink-0">
                        {new Date(act.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <p className="text-[13px] leading-[18px] text-textSecondary mb-2">
                      {act.details}
                    </p>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cx(
                          "inline-flex items-center gap-1 text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full",
                          badge.color,
                        )}
                      >
                        <BadgeIcon size={11} />
                        {badge.label}
                      </span>
                      {act.cardTitle && (
                        <span className="text-[12px] leading-[16px] font-medium text-textSecondary bg-panelAlt px-2 py-0.5 rounded-md truncate max-w-[160px]">
                          {act.cardTitle}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {!isPremium && (
            <div className="mt-4 p-5 rounded-[14px] bg-panel border border-border text-center shadow-soft">
              <div className="w-10 h-10 rounded-[10px] bg-accentTint text-accent flex items-center justify-center mx-auto mb-2.5">
                <Crown size={20} />
              </div>
              <h3 className="font-semibold text-[15px] leading-[20px] text-textPrimary mb-1">
                Unlock Full Activity Audit Trail
              </h3>
              <p className="text-[13px] leading-[18px] text-textSecondary mb-4">
                Free plan displays the 3 most recent actions. Upgrade to Pulse
                Premium for unlimited searchable history and CSV export.
              </p>
              <Button
                type="button"
                variant="primary"
                onClick={() =>
                  openUpgradeModal(
                    "Unlock full activity history & audit logs with Pulse Premium",
                  )
                }
                className="w-full"
              >
                <Crown size={15} />
                Upgrade to Premium
              </Button>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border flex items-center justify-between">
          <span className="text-[13px] leading-[18px] text-textSecondary">
            {boardActivities.length} total event
            {boardActivities.length !== 1 ? "s" : ""}
          </span>
          <Button
            type="button"
            variant="secondary"
            onClick={handleExportCsv}
          >
            <FileDown size={15} />
            Export Logs
          </Button>
        </div>
      </div>
    </div>
  );
}
