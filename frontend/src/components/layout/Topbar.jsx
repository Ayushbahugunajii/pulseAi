import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  PanelLeft,
  ChevronRight,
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
  const navControlsRef = useRef(null);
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

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (e) => {
      if (
        navControlsRef.current &&
        !navControlsRef.current.contains(e.target)
      ) {
        setOpen(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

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
    <header className="liquid-glass rounded-[14px] h-14 px-2 sm:px-3 flex items-center justify-between gap-2 shrink-0 min-w-0 relative z-40">
      <div className="flex items-center gap-1 sm:gap-2 min-w-0">
        <button
          type="button"
          className="lg:hidden w-11 h-11 rounded-[10px] hover:bg-nested flex items-center justify-center text-textPrimary hig-transition cursor-pointer shrink-0"
          onClick={onSidebar}
          aria-label="Open navigation sidebar"
        >
          <PanelLeft size={19} />
        </button>
        <Logo />
        <div className="hidden md:flex items-center text-[13px] leading-[18px] text-textSecondary gap-1.5 ml-1 min-w-0">
          <span>Workspace</span>
          <ChevronRight size={14} className="shrink-0 opacity-60" />
          <span className="text-textPrimary font-semibold truncate max-w-[160px]">
            {boardName || "Overview"}
          </span>
        </div>
      </div>

      {/* Desktop Search Bar */}
      <div className="hidden md:block flex-1 max-w-md mx-auto relative min-w-0">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-textSecondary pointer-events-none"
          size={16}
        />
        <input
          type="search"
          aria-label="Search boards, cards, and people"
          className="w-full min-h-[40px] bg-panel/80 border border-border rounded-full pl-10 pr-4 text-[14px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none hig-transition focus:border-accent focus:ring-2 focus:ring-accent/30"
          placeholder="Search boards, cards, and people"
        />
      </div>

      {/* Right Navigation Controls */}
      <div
        ref={navControlsRef}
        className="flex items-center gap-1 sm:gap-1.5 shrink-0"
      >
        {/* Sipper Navigation Button */}
        <Link
          to="/sipper"
          className={cx(
            "min-h-[44px] min-w-[44px] relative flex items-center justify-center gap-1.5 px-3 rounded-full text-[13px] leading-[18px] font-semibold hig-transition",
            location.pathname === "/sipper"
              ? "bg-accent text-accentFg"
              : "bg-nested hover:bg-accentTint text-textPrimary hover:text-accent",
          )}
          title="Open Sipper (Team Chat)"
        >
          <SipperLogo size={16} />
          <span className="hidden sm:inline">Sipper</span>
          {slackUnreadTotal > 0 && (
            <span className="bg-danger text-white text-[11px] leading-[14px] font-bold px-1.5 py-0.5 rounded-full">
              {slackUnreadTotal}
            </span>
          )}
        </Link>

        {/* Premium Button / Badge (Desktop & Tablet) */}
        {plan?.is_premium ? (
          <div className="hidden sm:flex min-h-[44px] items-center gap-1.5 px-3.5 rounded-full bg-accentTint text-[13px] leading-[18px] font-semibold text-accent">
            <Crown size={14} className="shrink-0" />
            <span className="hidden lg:inline">
              Premium · {plan.plan === "yearly" ? "Yearly" : "Monthly"}
            </span>
            <span className="lg:hidden">Pro</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openUpgradeModal()}
            className="hidden sm:flex min-h-[44px] items-center gap-1.5 px-3.5 rounded-full bg-accentTint hover:bg-accent/20 text-[13px] leading-[18px] font-semibold text-accent hig-transition cursor-pointer"
          >
            <Crown size={14} />
            <span>Upgrade</span>
          </button>
        )}

        {/* Notifications Bell (Visible on Mobile & Desktop) */}
        <div className="relative">
          <button
            type="button"
            data-tour="notifications"
            className="relative w-11 h-11 rounded-full hover:bg-nested flex items-center justify-center text-textPrimary hig-transition cursor-pointer"
            aria-label="Notifications"
            onClick={() => {
              setOpen(open === "notes" ? null : "notes");
              if (user) fetchNotifications();
            }}
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-danger ring-2 ring-panel" />
            )}
          </button>

          {open === "notes" && (
            <div className="fixed sm:absolute right-3 sm:right-0 top-[70px] sm:top-14 w-[calc(100vw-1.5rem)] sm:w-80 max-h-96 overflow-y-auto bg-panel border border-border shadow-glass rounded-[14px] z-50 animate-fade-in">
              <div className="p-3.5 flex justify-between items-center border-b border-border sticky top-0 bg-panel z-10">
                <b className="text-[15px] leading-[20px] font-semibold text-textPrimary">
                  Notifications
                </b>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="min-h-[44px] px-2.5 rounded-full text-[13px] leading-[18px] font-medium text-accent hover:bg-accentTint hig-transition cursor-pointer"
                    onClick={markAllNotificationsRead}
                  >
                    Mark all read
                  </button>
                  <button
                    type="button"
                    aria-label="Close notifications"
                    className="sm:hidden w-11 h-11 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-nested"
                    onClick={() => setOpen(null)}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
              {notes.length === 0 && (
                <div className="p-6 text-center text-[13px] leading-[18px] text-textSecondary bg-panel">
                  No notifications yet.
                </div>
              )}
              <div className="bg-panel divide-y divide-border">
                {notes.map((n) => {
                  const isInviteType =
                    n.type === "invite" || n.type === "channel_invite";
                  const isPendingInvite =
                    isInviteType && !n.is_read && !handled.includes(n.id);
                  return (
                    <div
                      key={n.id}
                      className={cx(
                        "p-3.5",
                        !n.is_read && "bg-accentTint/50",
                      )}
                    >
                      <div className="text-[13px] leading-[18px] font-semibold text-textPrimary">
                        {n.message}
                      </div>
                      <div className="text-[12px] leading-[16px] text-textSecondary mt-1">
                        {new Date(n.created_at).toLocaleString()}
                      </div>
                      {isPendingInvite && (
                        <div className="flex gap-2 mt-2.5">
                          <button
                            type="button"
                            onClick={() => handleAccept(n)}
                            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 text-[13px] leading-[18px] font-semibold bg-accent text-accentFg rounded-full px-3 hover:brightness-95 hig-transition cursor-pointer"
                          >
                            <Check size={14} />
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(n)}
                            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 text-[13px] leading-[18px] font-semibold bg-nested text-textPrimary rounded-full px-3 hover:bg-border hig-transition cursor-pointer"
                          >
                            <X size={14} />
                            Decline
                          </button>
                        </div>
                      )}
                      {isInviteType && (n.is_read || handled.includes(n.id)) && (
                        <div className="text-[12px] leading-[16px] text-success mt-1.5 font-semibold">
                          Handled
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar Menu (Desktop & Mobile) */}
        <div className="relative">
          <button
            type="button"
            data-tour="user-menu"
            onClick={() => setOpen(open === "user" ? null : "user")}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center gap-1.5 rounded-full hover:bg-nested px-1.5 hig-transition cursor-pointer"
            aria-label="Profile menu"
          >
            <Avatar user={user || users[0]} />
          </button>
          {open === "user" && (
            <div className="absolute right-0 top-14 w-56 bg-panel border border-border shadow-glass rounded-[14px] p-1.5 z-50 animate-fade-in">
              <div className="px-3 py-2.5 border-b border-border mb-1">
                <div className="text-[13px] leading-[18px] font-semibold text-textPrimary truncate">
                  {user?.name}
                </div>
                <div className="text-[12px] leading-[16px] text-textSecondary truncate">
                  {user?.email}
                </div>
              </div>
              <Link
                className="min-h-[44px] flex items-center gap-2.5 px-3 text-[15px] leading-[20px] rounded-[10px] text-textPrimary hover:bg-nested hig-transition"
                to="/settings"
                onClick={() => setOpen(null)}
              >
                <User size={16} className="text-textSecondary" />
                Profile & Settings
              </Link>
              <button
                type="button"
                className="w-full min-h-[44px] flex items-center gap-2.5 text-left px-3 text-[15px] leading-[20px] rounded-[10px] text-textPrimary hover:bg-nested hig-transition cursor-pointer"
                onClick={async () => {
                  setOpen(null);
                  const ok = await replayTour();
                  if (ok) navigate("/");
                }}
              >
                <Compass size={16} className="text-textSecondary" />
                Take the tour
              </button>
              <div className="my-1 border-t border-border" />
              <button
                type="button"
                className="w-full min-h-[44px] flex items-center gap-2.5 text-left px-3 text-[15px] leading-[20px] rounded-[10px] hover:bg-danger/10 text-danger font-medium hig-transition cursor-pointer"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>
          )}
        </div>

        {/* Mobile Three-Dot Overflow Menu */}
        <div className="relative sm:hidden">
          <button
            type="button"
            onClick={() =>
              setOpen(open === "mobileOverflow" ? null : "mobileOverflow")
            }
            className="w-11 h-11 rounded-full hover:bg-nested flex items-center justify-center text-textPrimary hig-transition cursor-pointer"
            aria-label="More options"
          >
            <MoreVertical size={18} />
          </button>

          {open === "mobileOverflow" && (
            <div className="fixed right-3 top-[70px] w-60 bg-panel border border-border shadow-glass rounded-[14px] p-1.5 z-50 space-y-0.5 animate-fade-in">
              <button
                type="button"
                onClick={() => {
                  setOpen("notes");
                  if (user) fetchNotifications();
                }}
                className="w-full min-h-[44px] flex items-center justify-between px-3 text-[15px] leading-[20px] rounded-[10px] text-textPrimary hover:bg-nested text-left hig-transition cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Bell size={16} className="text-textSecondary" />
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="bg-danger text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>

              <Link
                to="/settings"
                onClick={() => setOpen(null)}
                className="w-full min-h-[44px] flex items-center gap-2.5 px-3 text-[15px] leading-[20px] rounded-[10px] text-textPrimary hover:bg-nested hig-transition"
              >
                <User size={16} className="text-textSecondary" />
                Profile
              </Link>

              <Link
                to="/settings"
                onClick={() => setOpen(null)}
                className="w-full min-h-[44px] flex items-center gap-2.5 px-3 text-[15px] leading-[20px] rounded-[10px] text-textPrimary hover:bg-nested hig-transition"
              >
                <Settings size={16} className="text-textSecondary" />
                Settings
              </Link>

              <Link
                to="/sipper"
                onClick={() => setOpen(null)}
                className="w-full min-h-[44px] flex items-center justify-between px-3 text-[15px] leading-[20px] rounded-[10px] text-textPrimary hover:bg-nested hig-transition"
              >
                <span className="flex items-center gap-2.5">
                  <SipperLogo size={16} />
                  Sipper Chat
                </span>
                {slackUnreadTotal > 0 && (
                  <span className="bg-accent text-accentFg text-[11px] font-bold px-2 py-0.5 rounded-full">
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
                  className="w-full min-h-[44px] flex items-center gap-2.5 px-3 text-[15px] leading-[20px] rounded-[10px] hover:bg-accentTint text-accent font-semibold text-left hig-transition cursor-pointer"
                >
                  <Crown size={16} />
                  Upgrade to Premium
                </button>
              )}

              <div className="my-1 border-t border-border" />

              <button
                type="button"
                onClick={handleLogout}
                className="w-full min-h-[44px] flex items-center gap-2.5 px-3 text-[15px] leading-[20px] rounded-[10px] hover:bg-danger/10 text-danger font-medium text-left hig-transition cursor-pointer"
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
