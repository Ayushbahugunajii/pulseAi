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
  Folder,
  FolderOpen,
} from "lucide-react";
import { cx } from "@/lib/utils";
import Logo from "@/components/ui/Logo";
import SipperLogo from "@/components/ui/SipperLogo";
import { usePulseStore } from "@/store/usePulseStore";

export default function Sidebar({ boardId, onClose }) {
  const location = useLocation();
  const { boards, fetchBoards, user, plan, openUpgradeModal, slackUnreadTotal } =
    usePulseStore();
  const [analyticsFolderOpen, setAnalyticsFolderOpen] = useState(false);
  const [expandedView, setExpandedView] = useState(null);

  useEffect(() => {
    if (user && boards.length === 0) {
      fetchBoards();
    }
  }, [user, boards.length, fetchBoards]);

  const links = [
    { to: "/", label: "Overview", icon: LayoutDashboard, matchExact: true },
    { to: "/", label: "My work", icon: CheckSquare, matchExact: false },
    { to: "/settings/members", label: "Members", icon: Users, matchExact: true },
  ];

  const workspaceViews = [
    { key: "workload", label: "Workload", icon: BarChart3, isFree: true },
    { key: "timeline", label: "Timeline", icon: CalendarDays, isFree: true },
    { key: "dependencies", label: "Dependencies", icon: GitBranch, isFree: false },
    { key: "burndown", label: "Burndown", icon: BarChart3, isFree: false },
    { key: "analytics", label: "Analytics", icon: TrendingUp, isFree: true },
  ];

  const isViewLocked = (isFree) => !isFree && !plan?.is_premium;

  return (
    <aside className="liquid-glass w-64 h-full lg:rounded-[14px] flex flex-col shrink-0 overflow-y-auto text-textPrimary">
      <div className="min-h-[56px] px-3 flex items-center justify-between border-b border-border lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation sidebar"
          className="w-11 h-11 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-nested hig-transition cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-3 space-y-1">
        <div className="text-[12px] leading-[16px] text-textSecondary uppercase font-semibold tracking-wider px-3 py-1">
          Workspace
        </div>
        {links.map(({ to, label, icon: Icon, matchExact }) => {
          const isActive =
            matchExact && location.pathname === to && !boardId;
          return (
            <Link
              key={label}
              to={to}
              onClick={onClose}
              className={cx(
                "min-h-[44px] flex items-center gap-3 px-3 rounded-[10px] text-[15px] leading-[20px] font-medium hig-transition",
                isActive
                  ? "bg-accentTint text-accent font-semibold"
                  : "text-textPrimary hover:bg-nested",
              )}
            >
              <Icon
                size={18}
                className={isActive ? "text-accent" : "text-textSecondary"}
              />
              {label}
            </Link>
          );
        })}

        {!boardId && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setAnalyticsFolderOpen((prev) => !prev)}
              aria-expanded={analyticsFolderOpen}
              className={cx(
                "w-full min-h-[44px] flex items-center justify-between px-3 rounded-[10px] text-[15px] leading-[20px] font-medium hig-transition text-left cursor-pointer",
                analyticsFolderOpen
                  ? "bg-nested text-textPrimary font-semibold"
                  : "hover:bg-nested text-textPrimary",
              )}
            >
              <div className="flex items-center gap-3">
                {analyticsFolderOpen ? (
                  <FolderOpen size={18} className="text-textPrimary" />
                ) : (
                  <Folder size={18} className="text-textSecondary" />
                )}
                <span>Analytics</span>
              </div>
              <ChevronDown
                size={16}
                className={cx(
                  "text-textSecondary hig-transition",
                  analyticsFolderOpen ? "rotate-180" : "",
                )}
              />
            </button>

            {analyticsFolderOpen && (
              <div className="ml-3 pl-3 mt-1 border-l border-border flex flex-col gap-1 py-0.5">
                {workspaceViews.map(({ key, label, icon: Icon, isFree }) => {
                  const isExpanded = expandedView === key;
                  const locked = isViewLocked(isFree);

                  return (
                    <div key={key}>
                      <button
                        type="button"
                        onClick={() => {
                          if (locked) {
                            openUpgradeModal(
                              `Unlock ${label} view with Pulse Premium`,
                            );
                            return;
                          }
                          setExpandedView(isExpanded ? null : key);
                        }}
                        className={cx(
                          "w-full min-h-[42px] flex items-center justify-between px-2.5 rounded-[10px] text-[14px] leading-[20px] font-medium hig-transition text-left cursor-pointer",
                          isExpanded
                            ? "bg-nested text-textPrimary font-semibold"
                            : "hover:bg-nested text-textPrimary",
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon size={16} className="text-textSecondary" />
                          <span>{label}</span>
                        </div>
                        {locked ? (
                          <span className="inline-flex items-center gap-1 text-[11px] leading-[16px] font-semibold text-accent bg-accentTint px-2 py-0.5 rounded-full">
                            <Lock size={11} />
                            Pro
                          </span>
                        ) : (
                          <ChevronDown
                            size={15}
                            className={cx(
                              "text-textSecondary hig-transition",
                              isExpanded ? "rotate-180" : "",
                            )}
                          />
                        )}
                      </button>
                      {isExpanded && !locked && (
                        <div className="ml-2.5 pl-2.5 my-1 border-l border-border flex flex-col gap-1.5 py-1">
                          {boards.length === 0 ? (
                            <div className="px-2 py-2 text-[13px] leading-[18px] text-textSecondary">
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
                                  className="group block min-h-[44px] px-2.5 py-2 rounded-[10px] bg-panel hover:bg-panelAlt border border-border hig-transition"
                                >
                                  <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span
                                        className="w-2.5 h-2.5 rounded-full shrink-0"
                                        style={{
                                          backgroundColor:
                                            b.color || "var(--pulse-accent)",
                                        }}
                                      />
                                      <span className="text-[13px] leading-[18px] font-medium text-textPrimary truncate group-hover:text-accent hig-transition">
                                        {b.name}
                                      </span>
                                    </div>
                                    <span className="text-[12px] leading-[16px] text-textSecondary font-mono shrink-0">
                                      {completed}/{total}
                                    </span>
                                  </div>
                                  <div className="w-full h-1.5 bg-nested rounded-full overflow-hidden">
                                    <div
                                      className="h-full rounded-full hig-transition"
                                      style={{
                                        width: `${pct}%`,
                                        backgroundColor:
                                          b.color || "var(--pulse-accent)",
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
        )}
      </div>

      {boardId && (
        <div className="p-3 border-t border-border space-y-1">
          <div className="text-[12px] leading-[16px] text-textSecondary uppercase font-semibold tracking-wider px-3 py-1">
            Current board
          </div>
          <Link
            to={`/board/${boardId}`}
            onClick={onClose}
            className={cx(
              "min-h-[44px] flex items-center gap-3 px-3 rounded-[10px] text-[15px] leading-[20px] hig-transition",
              !location.search.includes("view=")
                ? "bg-accentTint text-accent font-semibold"
                : "text-textPrimary hover:bg-nested font-medium",
            )}
          >
            <FolderKanban
              size={18}
              className={
                !location.search.includes("view=")
                  ? "text-accent"
                  : "text-textSecondary"
              }
            />
            Board
          </Link>
          <Link
            to={`/board/${boardId}?view=workload`}
            onClick={onClose}
            className={cx(
              "min-h-[44px] flex items-center gap-3 px-3 rounded-[10px] text-[15px] leading-[20px] hig-transition",
              location.search.includes("view=workload")
                ? "bg-accentTint text-accent font-semibold"
                : "text-textPrimary hover:bg-nested font-medium",
            )}
          >
            <BarChart3
              size={18}
              className={
                location.search.includes("view=workload")
                  ? "text-accent"
                  : "text-textSecondary"
              }
            />
            Workload
          </Link>
          <Link
            to={`/board/${boardId}?view=analytics`}
            onClick={onClose}
            className={cx(
              "min-h-[44px] flex items-center gap-3 px-3 rounded-[10px] text-[15px] leading-[20px] hig-transition",
              location.search.includes("view=analytics")
                ? "bg-accentTint text-accent font-semibold"
                : "text-textPrimary hover:bg-nested font-medium",
            )}
          >
            <TrendingUp
              size={18}
              className={
                location.search.includes("view=analytics")
                  ? "text-accent"
                  : "text-textSecondary"
              }
            />
            Analytics
          </Link>
          <Link
            to={`/board/${boardId}?view=timeline`}
            onClick={onClose}
            className={cx(
              "min-h-[44px] flex items-center gap-3 px-3 rounded-[10px] text-[15px] leading-[20px] hig-transition",
              location.search.includes("view=timeline")
                ? "bg-accentTint text-accent font-semibold"
                : "text-textPrimary hover:bg-nested font-medium",
            )}
          >
            <CalendarDays
              size={18}
              className={
                location.search.includes("view=timeline")
                  ? "text-accent"
                  : "text-textSecondary"
              }
            />
            Timeline
          </Link>
          <Link
            to={`/board/${boardId}?view=dependencies`}
            onClick={(e) => {
              if (!plan?.is_premium) {
                e.preventDefault();
                openUpgradeModal("Unlock Dependencies view with Pulse Premium");
              } else {
                onClose?.();
              }
            }}
            className={cx(
              "min-h-[44px] flex items-center justify-between px-3 rounded-[10px] text-[15px] leading-[20px] hig-transition",
              location.search.includes("view=dependencies")
                ? "bg-accentTint text-accent font-semibold"
                : "text-textPrimary hover:bg-nested font-medium",
            )}
          >
            <div className="flex items-center gap-3">
              <GitBranch
                size={18}
                className={
                  location.search.includes("view=dependencies")
                    ? "text-accent"
                    : "text-textSecondary"
                }
              />
              Dependencies
            </div>
            {!plan?.is_premium && (
              <Lock size={14} className="text-textSecondary shrink-0" />
            )}
          </Link>
          <Link
            to={`/board/${boardId}?view=burndown`}
            onClick={(e) => {
              if (!plan?.is_premium) {
                e.preventDefault();
                openUpgradeModal("Unlock Burndown view with Pulse Premium");
              } else {
                onClose?.();
              }
            }}
            className={cx(
              "min-h-[44px] flex items-center justify-between px-3 rounded-[10px] text-[15px] leading-[20px] hig-transition",
              location.search.includes("view=burndown")
                ? "bg-accentTint text-accent font-semibold"
                : "text-textPrimary hover:bg-nested font-medium",
            )}
          >
            <div className="flex items-center gap-3">
              <BarChart3
                size={18}
                className={
                  location.search.includes("view=burndown")
                    ? "text-accent"
                    : "text-textSecondary"
                }
              />
              Burndown
            </div>
            {!plan?.is_premium && (
              <Lock size={14} className="text-textSecondary shrink-0" />
            )}
          </Link>
        </div>
      )}

      <div className="mt-auto p-3 border-t border-border space-y-1">
        <Link
          to="/sipper"
          onClick={onClose}
          className={cx(
            "w-full min-h-[44px] flex items-center justify-between px-3 rounded-[10px] text-[15px] leading-[20px] font-medium hig-transition",
            location.pathname === "/sipper"
              ? "bg-accentTint text-accent font-semibold"
              : "hover:bg-nested text-textPrimary",
          )}
          title="Open Sipper (Team Chat)"
        >
          <span className="flex items-center gap-3">
            <SipperLogo size={18} />
            <span>Sipper</span>
          </span>
          {slackUnreadTotal > 0 && (
            <span className="bg-accent text-accentFg text-[12px] leading-[16px] font-semibold px-2 py-0.5 rounded-full">
              {slackUnreadTotal}
            </span>
          )}
        </Link>
        <Link
          to="/settings"
          onClick={onClose}
          className={cx(
            "min-h-[44px] flex items-center gap-3 px-3 rounded-[10px] text-[15px] leading-[20px] hig-transition",
            location.pathname.startsWith("/settings") &&
              location.pathname !== "/settings/members"
              ? "bg-accentTint text-accent font-semibold"
              : "text-textPrimary hover:bg-nested font-medium",
          )}
        >
          <SettingsIcon
            size={18}
            className={
              location.pathname.startsWith("/settings") &&
              location.pathname !== "/settings/members"
                ? "text-accent"
                : "text-textSecondary"
            }
          />
          Settings
        </Link>
        <div className="px-3 pt-2 text-[12px] leading-[16px] text-textSecondary">
          Pulse · Momentum Workspace
        </div>
      </div>
    </aside>
  );
}
