import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { PanelLeft, ChevronDown, Search, Bell, Check, X, Crown } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { users } from "@/lib/mockData";
import { cx } from "@/lib/utils";
import Logo from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Avatar";

export default function Topbar({ onSidebar, boardName }) {
  const [open, setOpen] = useState(null);
  const [handled, setHandled] = useState([]);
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
  } = usePulseStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleAccept = async (n) => {
    const inviteId = n.invite_id || n.related_id;
    await acceptInvite(inviteId);
    setHandled((h) => [...h, n.id]);
  };

  const handleReject = async (n) => {
    const inviteId = n.invite_id || n.related_id;
    await rejectInvite(inviteId);
    setHandled((h) => [...h, n.id]);
  };
  
  return (
    <header className="h-16 bg-panel border-b border-border flex items-center px-4 gap-4 shrink-0">
      <button
        className="lg:hidden p-2 hover:bg-nested rounded"
        onClick={onSidebar}
      >
        <PanelLeft size={18} />
      </button>
      <Logo />
      <div className="hidden md:flex items-center text-sm text-textSecondary gap-2 ml-4">
        <span>Workspace</span>
        <ChevronDown size={14} />
        <span className="text-textPrimary font-semibold">
          {boardName || "Overview"}
        </span>
      </div>
      <div className="flex-1 max-w-xl mx-auto relative">
        <Search
          className="absolute left-3 top-2.5 text-textSecondary"
          size={17}
        />
        <input
          className="w-full h-9 bg-nested/60 border border-border rounded-lg pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-accent"
          placeholder="Search boards, cards, and people"
        />
      </div>
      {/* Premium Button / Badge */}
      {plan?.is_premium ? (
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-yellow-400/20 to-amber-500/20 border border-yellow-500/40 text-xs font-semibold text-yellow-500">
          <Crown size={14} className="shrink-0 text-yellow-500" />
          <span>
            Premium - {plan.plan === "yearly" ? "Yearly" : "Monthly"}
            {plan.expires_at ? `, expires ${new Date(plan.expires_at).toLocaleDateString()}` : ""}
          </span>
        </div>
      ) : (
        <button
          onClick={() => openUpgradeModal()}
          className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-yellow-400/20 via-amber-400/25 to-yellow-500/20 hover:from-yellow-400/30 hover:via-amber-400/35 hover:to-yellow-500/30 border border-yellow-500/50 hover:border-yellow-400/70 text-xs font-semibold text-yellow-600 transition-all duration-200 shadow-sm hover:shadow-yellow-500/20 hover:shadow-md"
        >
          <Crown size={14} className="text-yellow-500 drop-shadow-sm" />
          <span className="text-yellow-600">Premium</span>
        </button>
      )}

      <div className="relative">
        <button
          data-tour="notifications"
          className="p-2 rounded-lg hover:bg-nested"
          onClick={() => {
            setOpen(open === "notes" ? null : "notes");
            fetchNotifications();
          }}
        >
          <Bell size={19} />
          {notes.some((n) => !n.is_read) && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger" />
          )}
        </button>
        {open === "notes" && (
          <div className="absolute right-0 top-11 w-80 max-h-96 overflow-y-auto bg-panel shadow-large border border-border rounded-xl z-30">
            <div className="p-3 flex justify-between border-b border-border sticky top-0 bg-panel">
              <b className="text-sm">Notifications</b>
              <button
                className="text-xs text-textSecondary hover:text-textPrimary"
                onClick={markAllNotificationsRead}
              >
                Mark all as read
              </button>
            </div>
            {notes.length === 0 && (
              <div className="p-4 text-center text-xs text-textSecondary">
                No notifications yet.
              </div>
            )}
            {notes.map((n) => {
              const isPendingInvite =
                n.type === "invite" && !n.is_read && !handled.includes(n.id);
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
                  {n.type === "invite" && (n.is_read || handled.includes(n.id)) && (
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
      <div className="relative">
        <button
          data-tour="user-menu"
          onClick={() => setOpen(open === "user" ? null : "user")}
          className="flex items-center gap-2 rounded-lg hover:bg-nested p-1"
        >
          <Avatar user={user || users[0]} />
          <ChevronDown size={14} />
        </button>
        {open === "user" && (
          <div className="absolute right-0 top-11 w-44 bg-panel shadow-large border border-border rounded-xl p-1 z-30">
            <Link
              className="block px-3 py-2 text-sm rounded hover:bg-nested"
              to="/settings/profile"
            >
              Profile
            </Link>
            <Link
              className="block px-3 py-2 text-sm rounded hover:bg-nested"
              to="/settings/profile"
            >
              Settings
            </Link>
            <button
              className="w-full text-left px-3 py-2 text-sm rounded hover:bg-nested"
              onClick={async () => {
                setOpen(null);
                const ok = await replayTour();
                if (ok) navigate("/");
              }}
            >
              Take the tour
            </button>
            <button
              className="w-full text-left px-3 py-2 text-sm rounded hover:bg-nested text-danger"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
