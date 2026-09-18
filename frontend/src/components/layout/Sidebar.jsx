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
  Slack,
  Settings as SettingsIcon,
} from "lucide-react";
import { cx } from "@/lib/utils";
import Logo from "@/components/ui/Logo";

export default function Sidebar({ boardId, onClose }) {
  const location = useLocation();
  const links = [
    { to: "/", label: "Overview", icon: LayoutDashboard },
    { to: "/", label: "My work", icon: CheckSquare },
    { to: "/settings/members", label: "Members", icon: Users },
  ];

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
      </div>
      {boardId && (
        <div className="p-3 border-t border-border">
          <div className="text-[10px] text-textSecondary uppercase font-bold tracking-widest px-3 mb-2">
            Current board
          </div>
          <Link
            to={`/board/${boardId}`}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold bg-accent/30 border-l-2 border-accent"
          >
            <FolderKanban size={17} />
            Board
          </Link>
          <Link
            to={`/board/${boardId}?view=workload`}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-nested"
          >
            <BarChart3 size={16} />
            Workload
          </Link>
          <Link
            to={`/board/${boardId}?view=timeline`}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-nested"
          >
            <CalendarDays size={16} />
            Timeline
          </Link>
          <Link
            to={`/board/${boardId}?view=dependencies`}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-nested"
          >
            <GitBranch size={16} />
            Dependencies
          </Link>
          <Link
            to={`/board/${boardId}?view=burndown`}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-nested"
          >
            <BarChart3 size={16} />
            Burndown
          </Link>
        </div>
      )}
      <div className="mt-auto p-3 border-t border-border">
        <a
          href="https://slack.com/oauth/v2/authorize?scope=channels:read,chat:write&client_id=pulse-slack"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-nested transition-colors group"
        >
          <Slack
            size={17}
            className="text-textSecondary group-hover:text-textPrimary"
          />
          Connect to Slack
        </a>
        <Link
          to="/settings/profile"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-nested"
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
