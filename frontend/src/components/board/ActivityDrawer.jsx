import { useState, useMemo } from "react";
import {
  X,
  History,
  Search,
  Filter,
  Crown,
  Clock,
  Sparkles,
  Zap,
  ArrowRight,
  CheckCircle2,
  Plus,
  Trash2,
  FileDown,
  User,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import Button from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { cx } from "@/lib/utils";

export default function ActivityDrawer({ boardId, boardName, isOpen, onClose }) {
  const { activities, plan, openUpgradeModal, user } = usePulseStore();
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  const isPremium = !!plan?.is_premium;

  const boardActivities = useMemo(() => {
    let list = (activities || []).filter(
      (a) => !a.boardId || a.boardId === boardId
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
          a.userName?.toLowerCase().includes(q)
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
          color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
        };
      case "move":
        return {
          icon: ArrowRight,
          label: "Moved",
          color: "bg-sky-500/10 text-sky-600 border-sky-500/20",
        };
      case "complete":
        return {
          icon: CheckCircle2,
          label: "Completed",
          color: "bg-success/15 text-success border-success/30",
        };
      case "time":
        return {
          icon: Clock,
          label: "Time Logged",
          color: "bg-purple-500/10 text-purple-600 border-purple-500/20",
        };
      case "ai":
        return {
          icon: Sparkles,
          label: "Pulse AI",
          color: "bg-amber-500/15 text-amber-600 border-amber-500/30",
        };
      case "delete":
        return {
          icon: Trash2,
          label: "Deleted",
          color: "bg-danger/10 text-danger border-danger/20",
        };
      default:
        return {
          icon: Zap,
          label: "Activity",
          color: "bg-accent/15 text-accent border-accent/30",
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
    link.setAttribute("download", `activity_logs_${boardName || "board"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-panel h-full shadow-2xl border-l border-border flex flex-col z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center text-accent">
              <History size={18} />
            </div>
            <div>
              <h2 className="font-bold text-base text-textPrimary leading-none">
                Activity History & Logs
              </h2>
              <span className="text-xs text-textSecondary mt-1 block">
                Audit trail for {boardName || "this board"}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-nested text-textSecondary transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-border space-y-3 bg-panelAlt/40">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-2.5 text-textSecondary"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search logs by card, member, action..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-panel border border-border rounded-lg outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs">
            {[
              { id: "all", label: "All" },
              { id: "cards", label: "Cards" },
              { id: "status", label: "Status" },
              { id: "time", label: "Time Logged" },
              { id: "ai", label: "Pulse AI" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cx(
                  "px-2.5 py-1 rounded-full whitespace-nowrap font-medium transition-colors",
                  activeTab === tab.id
                    ? "bg-textPrimary text-white shadow-xs"
                    : "bg-nested/60 text-textSecondary hover:bg-nested"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Activity Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {visibleActivities.length === 0 ? (
            <div className="py-12 text-center text-textSecondary text-xs">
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
                  className="p-3 bg-panel border border-border rounded-xl shadow-xs hover:border-accent/40 transition-colors flex items-start gap-3"
                >
                  <Avatar name={act.userName || "User"} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-xs text-textPrimary truncate">
                        {act.userName || "Team Member"}
                      </span>
                      <span className="text-[10px] text-textSecondary whitespace-nowrap shrink-0">
                        {new Date(act.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <p className="text-xs text-textSecondary leading-relaxed mb-2">
                      {act.details}
                    </p>

                    <div className="flex items-center gap-2">
                      <span
                        className={cx(
                          "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                          badge.color
                        )}
                      >
                        <BadgeIcon size={10} />
                        {badge.label}
                      </span>
                      {act.cardTitle && (
                        <span className="text-[10px] font-medium text-textSecondary bg-nested/60 px-2 py-0.5 rounded-md truncate max-w-[150px]">
                          {act.cardTitle}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Locked Overlay for Free Users */}
          {!isPremium && (
            <div className="mt-4 p-5 rounded-2xl bg-gradient-to-b from-amber-500/10 to-amber-500/5 border border-amber-500/30 text-center relative overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 flex items-center justify-center mx-auto mb-2 shadow-sm">
                <Crown size={20} />
              </div>
              <h3 className="font-bold text-sm text-textPrimary mb-1">
                Unlock Full Activity Audit Trail
              </h3>
              <p className="text-xs text-textSecondary mb-4 leading-relaxed">
                Free plan displays the 3 most recent actions. Upgrade to Pulse
                Premium for unlimited searchable history and CSV export.
              </p>
              <Button
                variant="primary"
                onClick={() =>
                  openUpgradeModal(
                    "Unlock full activity history & audit logs with Pulse Premium"
                  )
                }
                className="w-full text-xs font-semibold"
              >
                <Crown size={14} className="mr-1.5" />
                Upgrade to Premium
              </Button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border flex items-center justify-between bg-panelAlt/30">
          <span className="text-xs text-textSecondary">
            {boardActivities.length} total event{boardActivities.length !== 1 ? "s" : ""}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            className="text-xs flex items-center gap-1.5"
          >
            <FileDown size={14} />
            Export Logs
          </Button>
        </div>
      </div>
    </div>
  );
}
