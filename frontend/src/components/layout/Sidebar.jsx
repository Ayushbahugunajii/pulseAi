import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  X,
  FolderKanban,
  BarChart3,
  CalendarDays,
  GitBranch,
  Settings as SettingsIcon,
  ChevronDown,
  Lock,
  TrendingUp,
} from "lucide-react";
import { cx } from "@/lib/utils";
import Logo from "@/components/ui/Logo";
import SipperLogo from "@/components/ui/SipperLogo";
import { usePulseStore } from "@/store/usePulseStore";

export default function Sidebar({ boardId, onClose }) {
  const location = useLocation();
  const { boards, fetchBoards, user, plan, openUpgradeModal, slackUnreadTotal } = usePulseStore();
  const [expandedView, setExpandedView] = useState(null);

  useEffect(() => {
    if (user && boards.length === 0) {
      fetchBoards();
    }
  }, [user, boards.length, fetchBoards]);

  const links = [
    { to: "/", label: "Overview", icon: LayoutDashboard },
    { to: "/", label: "My work", icon: CheckSquare },
    { to: "/settings/members", label: "Members", icon: Users },
  ];

  const workspaceViews = [
    { key: "workload", label: "Workload", icon: BarChart3, isFree: true },
    { key: "analytics", label: "Analytics", icon: TrendingUp, isFree: true },
    { key: "timeline", label: "Timeline", icon: CalendarDays, isFree: true },
    { key: "dependencies", label: "Dependencies", icon: GitBranch, isFree: false },
    { key: "burndown", label: "Burndown", icon: BarChart3, isFree: false },
  ];

  const isViewLocked = (isFree) => !isFree && !plan?.is_premium;

  return (
    <aside className="w-60 h-full bg-panel border-r border-border flex flex-col shrink-0 overflow-y-auto">
      <div className="h-16 px-4 flex items-center justify-between border-b border-border lg:hidden">
        <Logo />
        <button onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <div className="p-3">
        <div className="text-[10px] text-textSecondary uppercase font-bold tracking-widest px-3 mb-2">
          Workspace
        </div>
        {links.map(({ to, label, icon: Icon }) => (
          <Link
            key={label}
            to={to}
            className={cx(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mb-1",
              location.pathname === to && !boardId
                ? "bg-accent/30 border-l-2 border-accent"
                : "hover:bg-nested",
            )}
          >
            <Icon size={17} />
            {label}
          </Link>
        ))}

        {!boardId && (
          <div className="mt-1 flex flex-col gap-1">
            {workspaceViews.map(({ key, label, icon: Icon, isFree }) => {
              const isExpanded = expandedView === key;
              const locked = isViewLocked(isFree);

              return (
                <div key={key}>
                  <button
                    type="button"
                    onClick={() => {
                      if (locked) {
                        openUpgradeModal(`Unlock ${label} view with Pulse Premium`);
                        return;
                      }
                      setExpandedView(isExpanded ? null : key);
                    }}
                    className={cx(
                      "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left",
                      isExpanded
                        ? "bg-nested text-textPrimary"
                        : "hover:bg-nested text-textPrimary",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={17} />
                      <span>{label}</span>
                    </div>
                    {locked ? (
                      <span className="flex items-center gap-1 text-[10px] font-semibold text-textSecondary/80 bg-nested px-1.5 py-0.5 rounded border border-border/80">
                        <Lock size={11} className="text-accent" />
                        PRO
                      </span>
                    ) : (
                      <ChevronDown
                        size={15}
                        className={cx(
                          "text-textSecondary transition-transform duration-200",
                          isExpanded ? "rotate-180" : "",
                        )}
                      />
                    )}
                  </button>
                  {isExpanded && !locked && (
                    <div className="ml-3 pl-3 my-1 border-l border-border/80 flex flex-col gap-1.5 py-1">
                      {boards.length === 0 ? (
                        <div className="px-2 py-1.5 text-xs text-textSecondary italic">
                          No boards found
                        </div>
                      ) : (
                        boards.map((b) => {
                          const total = b.lists?.length
                            ? b.lists.reduce(
                                (acc, l) => acc + (l.cards?.length || 0),
                                0,
                              )
                            : Number(b.card_count ?? 0);
                          const completed = b.lists?.length
                            ? b.lists.reduce(
                                (acc, l) =>
                                  acc +
                                  (l.cards?.filter((c) => c.is_completed)
                                    ?.length || 0),
                                0,
                              )
                            : Number(
                                b.completed_card_count ??
                                  b.completed_cards ??
                                  0,
                              );
                          const pct =
                            total > 0
                              ? Math.min(
                                  100,
                                  Math.round((completed / total) * 100),
                                )
                              : 0;

                          return (
                            <Link
                              key={b.id}
                              to={`/board/${b.id}?view=${key}`}
                              onClick={onClose}
                              className="group block px-2.5 py-1.5 rounded-lg hover:bg-nested transition-colors"
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{
                                      backgroundColor: b.color || "#F5CB5C",
                                    }}
                                  />
                                  <span className="text-xs font-medium text-textPrimary truncate group-hover:text-accent">
                                    {b.name}
                                  </span>
                                </div>
                                <span className="text-[10px] text-textSecondary font-mono shrink-0">
                                  {completed}/{total}
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-nested rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: b.color || "#F5CB5C",
                                  }}
                                />
                              </div>
                            </Link>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {boardId && (
        <div className="p-3 border-t border-border">
          <div className="text-[10px] text-textSecondary uppercase font-bold tracking-widest px-3 mb-2">
            Current board
          </div>
          <Link
            to={`/board/${boardId}`}
            className={cx(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold",
              !location.search.includes("view=")
                ? "bg-accent/30 border-l-2 border-accent"
                : "hover:bg-nested",
            )}
          >
            <FolderKanban size={17} />
            Board
          </Link>
          <Link
            to={`/board/${boardId}?view=workload`}
            className={cx(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm",
              location.search.includes("view=workload")
                ? "bg-accent/20 font-semibold"
                : "hover:bg-nested",
            )}
          >
            <BarChart3 size={16} />
            Workload
          </Link>
          <Link
            to={`/board/${boardId}?view=analytics`}
            className={cx(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm",
              location.search.includes("view=analytics")
                ? "bg-accent/20 font-semibold"
                : "hover:bg-nested",
            )}
          >
            <TrendingUp size={16} />
            Analytics
          </Link>
          <Link
            to={`/board/${boardId}?view=timeline`}
            className={cx(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm",
              location.search.includes("view=timeline")
                ? "bg-accent/20 font-semibold"
                : "hover:bg-nested",
            )}
          >
            <CalendarDays size={16} />
            Timeline
          </Link>
          <Link
            to={`/board/${boardId}?view=dependencies`}
            onClick={(e) => {
              if (!plan?.is_premium) {
                e.preventDefault();
                openUpgradeModal("Unlock Dependencies view with Pulse Premium");
              }
            }}
            className={cx(
              "flex items-center justify-between px-3 py-2 rounded-lg text-sm",
              location.search.includes("view=dependencies")
                ? "bg-accent/20 font-semibold"
                : "hover:bg-nested",
            )}
          >
            <div className="flex items-center gap-3">
              <GitBranch size={16} />
              Dependencies
            </div>
            {!plan?.is_premium && <Lock size={12} className="text-textSecondary/70" />}
          </Link>
          <Link
            to={`/board/${boardId}?view=burndown`}
            onClick={(e) => {
              if (!plan?.is_premium) {
                e.preventDefault();
                openUpgradeModal("Unlock Burndown view with Pulse Premium");
              }
            }}
            className={cx(
              "flex items-center justify-between px-3 py-2 rounded-lg text-sm",
              location.search.includes("view=burndown")
                ? "bg-accent/20 font-semibold"
                : "hover:bg-nested",
            )}
          >
            <div className="flex items-center gap-3">
              <BarChart3 size={16} />
              Burndown
            </div>
            {!plan?.is_premium && <Lock size={12} className="text-textSecondary/70" />}
          </Link>
        </div>
      )}
      <div className="mt-auto p-3 border-t border-border">
        <Link
          to="/sipper"
          onClick={onClose}
          className={cx(
            "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group mb-1",
            location.pathname === "/sipper"
              ? "bg-accent/30 border-l-2 border-accent font-semibold text-textPrimary"
              : "hover:bg-nested text-textPrimary",
          )}
          title="Open Sipper (Team Chat)"
        >
          <span className="flex items-center gap-3">
            <SipperLogo size={18} />
            <span>Sipper</span>
          </span>
          {slackUnreadTotal > 0 && (
            <span className="bg-accent text-accentForeground text-[11px] font-bold px-1.5 py-0.5 rounded-full shadow-xs">
              {slackUnreadTotal}
            </span>
          )}
        </Link>
        <Link
          to="/settings"
          onClick={onClose}
          className={cx(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm",
            location.pathname.startsWith("/settings") &&
              location.pathname !== "/settings/members"
              ? "bg-accent/30 border-l-2 border-accent font-semibold"
              : "hover:bg-nested",
          )}
        >
          <SettingsIcon size={17} />
          Settings
        </Link>
        <div className="px-3 pt-4 text-xs text-textSecondary">
          Pulse v1.0 · Built for momentum
        </div>
      </div>
    </aside>
  );
}
