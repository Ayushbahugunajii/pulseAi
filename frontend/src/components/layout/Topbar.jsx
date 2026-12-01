import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  PanelLeft,
  ChevronDown,
  Search,
  Bell,
  Check,
  X,
  Crown,
  MoreVertical,
  User,
  Settings,
  LogOut,
  Compass,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { api } from "@/lib/api";
import { disconnectSocket } from "@/lib/socket";
import { users } from "@/lib/mockData";
import { cx } from "@/lib/utils";
import Logo from "@/components/ui/Logo";
import SipperLogo from "@/components/ui/SipperLogo";
import { Avatar } from "@/components/ui/Avatar";

export default function Topbar({ onSidebar, boardName }) {
  const [open, setOpen] = useState(null); // "notes" | "user" | "mobileOverflow" | null
  const [handled, setHandled] = useState([]);
  const location = useLocation();
  const {
    user,
    logout,
    notifications: notes,
    fetchNotifications,
    markAllNotificationsRead,
    acceptInvite,
    rejectInvite,
    replayTour,
    plan,
    openUpgradeModal,
    slackUnreadTotal,
    triggerSipperRefresh,
  } = usePulseStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, fetchNotifications]);

  const handleAccept = async (n) => {
    if (n.type === "channel_invite") {
      await api.acceptSlackInvite(n.channel_invite_id);
      triggerSipperRefresh();
      await fetchNotifications();
      setHandled((h) => [...h, n.id]);
      return;
    }
    const inviteId = n.invite_id || n.related_id;
    await acceptInvite(inviteId);
    setHandled((h) => [...h, n.id]);
  };

  const handleReject = async (n) => {
    if (n.type === "channel_invite") {
      await api.rejectSlackInvite(n.channel_invite_id);
      triggerSipperRefresh();
      await fetchNotifications();
      setHandled((h) => [...h, n.id]);
      return;
    }
    const inviteId = n.invite_id || n.related_id;
    await rejectInvite(inviteId);
    setHandled((h) => [...h, n.id]);
  };

  const unreadCount = notes.filter((n) => !n.is_read).length;

  const handleLogout = () => {
    setOpen(null);
    disconnectSocket();
    logout();
    navigate("/login");
  };

  return (
    <header className="h-16 bg-panel border-b border-border flex items-center justify-between px-3 sm:px-4 gap-2 sm:gap-3 shrink-0 min-w-0 relative z-20">
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
        <button
          className="lg:hidden p-2 hover:bg-nested rounded-lg shrink-0"
          onClick={onSidebar}
          aria-label="Open navigation sidebar"
        >
          <PanelLeft size={18} />
        </button>
        <Logo />
        <div className="hidden md:flex items-center text-sm text-textSecondary gap-2 ml-2 min-w-0">
          <span>Workspace</span>
          <ChevronDown size={14} className="shrink-0" />
          <span className="text-textPrimary font-semibold truncate max-w-[140px]">
            {boardName || "Overview"}
          </span>
        </div>
      </div>

      {/* Desktop Search Bar */}
      <div className="hidden md:block flex-1 max-w-md mx-auto relative min-w-0">
        <Search
          className="absolute left-3 top-2.5 text-textSecondary"
          size={17}
        />
        <input
          className="w-full h-9 bg-nested/60 border border-border rounded-lg pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-accent"
          placeholder="Search boards, cards, and people"
        />
      </div>

      {/* Right Navigation Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Sipper Navigation Button */}
        <Link
          to="/sipper"
          className={cx(
            "relative flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors",
            location.pathname === "/sipper"
              ? "bg-accent text-textPrimary border-accent shadow-xs"
              : "bg-nested/70 hover:bg-nested border-border text-textPrimary",
          )}
          title="Open Sipper (Team Chat)"
        >
          <SipperLogo size={16} />
          <span className="hidden sm:inline">Sipper</span>
          {slackUnreadTotal > 0 && (
            <span className="bg-danger text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
              {slackUnreadTotal}
            </span>
          )}
        </Link>

        {/* Premium Button / Badge (Desktop & Tablet) */}
        {plan?.is_premium ? (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-yellow-400/20 to-amber-500/20 border border-yellow-500/40 text-xs font-semibold text-yellow-600">
            <Crown size={14} className="shrink-0 text-yellow-500" />
            <span className="hidden lg:inline">
              Premium - {plan.plan === "yearly" ? "Yearly" : "Monthly"}
            </span>
            <span className="lg:hidden">PRO</span>
          </div>
        ) : (
          <button
            onClick={() => openUpgradeModal()}
            className="hidden sm:flex relative items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-yellow-400/20 via-amber-400/25 to-yellow-500/20 hover:from-yellow-400/30 border border-yellow-500/50 text-xs font-semibold text-yellow-600 transition-all"
          >
            <Crown size={14} className="text-yellow-500" />
            <span>Premium</span>
          </button>
        )}

        {/* Notifications Bell (Visible on Mobile & Desktop) */}
        <div className="relative">
          <button
            data-tour="notifications"
            className="relative p-2 rounded-lg hover:bg-nested"
            aria-label="Notifications"
            onClick={() => {
              setOpen(open === "notes" ? null : "notes");
              if (user) fetchNotifications();
            }}
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
            )}
          </button>

          {open === "notes" && (
            <div className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-11 w-[calc(100vw-1.5rem)] sm:w-80 max-h-96 overflow-y-auto bg-panel shadow-large border border-border rounded-xl z-50">
              <div className="p-3 flex justify-between items-center border-b border-border sticky top-0 bg-panel">
                <b className="text-sm">Notifications</b>
                <div className="flex items-center gap-3">
                  <button
                    className="text-xs text-textSecondary hover:text-textPrimary"
                    onClick={markAllNotificationsRead}
                  >
                    Mark all as read
                  </button>
                  <button
                    className="sm:hidden text-textSecondary hover:text-textPrimary"
                    onClick={() => setOpen(null)}
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
              {notes.length === 0 && (
                <div className="p-4 text-center text-xs text-textSecondary">
                  No notifications yet.
                </div>
              )}
              {notes.map((n) => {
                const isInviteType =
                  n.type === "invite" || n.type === "channel_invite";
                const isPendingInvite =
                  isInviteType && !n.is_read && !handled.includes(n.id);
                return (
                  <div
                    key={n.id}
                    className={cx(
                      "p-3 border-b border-border last:border-0",
                      !n.is_read && "bg-accent/10",
                    )}
                  >
                    <div className="text-sm font-semibold">{n.message}</div>
                    <div className="text-[11px] text-textSecondary mt-1">
                      {new Date(n.created_at).toLocaleString()}
                    </div>
                    {isPendingInvite && (
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleAccept(n)}
                          className="flex-1 flex items-center justify-center gap-1 text-xs font-semibold bg-success text-white rounded px-2 py-1.5"
                        >
                          <Check size={12} />
                          Accept
                        </button>
                        <button
                          onClick={() => handleReject(n)}
                          className="flex-1 flex items-center justify-center gap-1 text-xs font-semibold bg-nested rounded px-2 py-1.5"
                        >
                          <X size={12} />
                          Reject
                        </button>
                      </div>
                    )}
                    {isInviteType && (n.is_read || handled.includes(n.id)) && (
                      <div className="text-[11px] text-success mt-1.5 font-semibold">
                        Handled ✓
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Profile Avatar Menu (Desktop & Mobile) */}
        <div className="relative">
          <button
            data-tour="user-menu"
            onClick={() => setOpen(open === "user" ? null : "user")}
            className="flex items-center gap-1 sm:gap-2 rounded-lg hover:bg-nested p-1"
            aria-label="Profile menu"
          >
            <Avatar user={user || users[0]} />
            <ChevronDown size={14} className="hidden sm:inline" />
          </button>
          {open === "user" && (
            <div className="absolute right-0 top-11 w-48 bg-panel shadow-large border border-border rounded-xl p-1 z-50">
              <div className="px-3 py-2 border-b border-border mb-1">
                <div className="text-xs font-bold truncate">{user?.name}</div>
                <div className="text-[11px] text-textSecondary truncate">
                  {user?.email}
                </div>
              </div>
              <Link
                className="flex items-center gap-2 px-3 py-2 text-sm rounded hover:bg-nested"
                to="/settings"
                onClick={() => setOpen(null)}
              >
                <User size={14} />
                Profile & Settings
              </Link>
              <button
                className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm rounded hover:bg-nested"
                onClick={async () => {
                  setOpen(null);
                  const ok = await replayTour();
                  if (ok) navigate("/");
                }}
              >
                <Compass size={14} />
                Take the tour
              </button>
              <button
                className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm rounded hover:bg-nested text-danger"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                Log out
              </button>
            </div>
          )}
        </div>

        {/* Mobile Three-Dot Overflow Menu (for tight screens & extra actions) */}
        <div className="relative sm:hidden">
          <button
            type="button"
            onClick={() =>
              setOpen(open === "mobileOverflow" ? null : "mobileOverflow")
            }
            className="p-2 rounded-lg hover:bg-nested relative"
            aria-label="More options"
          >
            <MoreVertical size={18} />
          </button>

          {open === "mobileOverflow" && (
            <div className="fixed right-3 top-16 w-56 bg-panel shadow-large border border-border rounded-xl p-1.5 z-50 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  setOpen("notes");
                  if (user) fetchNotifications();
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg hover:bg-nested text-left"
              >
                <span className="flex items-center gap-2">
                  <Bell size={15} />
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="bg-danger text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>

              <Link
                to="/settings"
                onClick={() => setOpen(null)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-nested"
              >
                <User size={15} />
                Profile
              </Link>

              <Link
                to="/settings"
                onClick={() => setOpen(null)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-nested"
              >
                <Settings size={15} />
                Settings
              </Link>

              <Link
                to="/sipper"
                onClick={() => setOpen(null)}
                className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg hover:bg-nested"
              >
                <span className="flex items-center gap-2">
                  <SipperLogo size={15} />
                  Sipper Chat
                </span>
                {slackUnreadTotal > 0 && (
                  <span className="bg-accent text-textPrimary text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {slackUnreadTotal}
                  </span>
                )}
              </Link>

              {!plan?.is_premium && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(null);
                    openUpgradeModal();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-nested text-amber-600 font-semibold text-left"
                >
                  <Crown size={15} />
                  Upgrade to Premium
                </button>
              )}

              <div className="my-1 border-t border-border" />

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-danger/10 text-danger text-left"
              >
                <LogOut size={15} />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
