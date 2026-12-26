import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserPlus,
  User,
  Building2,
  Bell,
  Palette,
  Shield,
  LogOut,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { api } from "@/lib/api";
import { disconnectSocket } from "@/lib/socket";
import AppLayout from "@/components/layout/AppLayout";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { cx } from "@/lib/utils";
import ProfileSettings from "@/components/settings/ProfileSettings";
import AccountSettings from "@/components/settings/AccountSettings";
import NotificationSettings from "@/components/settings/NotificationSettings";
import ThemeSettings from "@/components/settings/ThemeSettings";
import SecuritySettings from "@/components/settings/SecuritySettings";

const SETTINGS_TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "account", label: "Account", icon: Building2 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "theme", label: "Theme", icon: Palette },
  { id: "security", label: "Security & Password", icon: Shield },
];

export default function Settings({ members = false }) {
  const {
    user,
    workspaceMembers,
    fetchWorkspaceMembers,
    sendInvite,
    logout,
  } = usePulseStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile");
  const [invite, setInvite] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState("");
  const [inviteSent, setInviteSent] = useState(false);

  useEffect(() => {
    if (members) fetchWorkspaceMembers();
  }, [members, fetchWorkspaceMembers]);

  const handleSearch = async () => {
    if (!searchEmail.trim()) return;
    setSearching(true);
    setSearchError("");
    setSearchResult(null);
    try {
      const found = await api.searchUserByEmail(searchEmail.trim());
      setSearchResult(found);
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleAdd = async () => {
    if (!searchResult) return;
    const ok = await sendInvite(searchResult.id);
    if (ok) {
      setInviteSent(true);
      setSearchResult(null);
    }
  };

  if (members) {
    return (
      <AppLayout boardName="Members">
        <main className="flex-1 overflow-y-auto p-5 md:p-8 max-w-4xl w-full mx-auto">
          <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
            <div>
              <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-textPrimary">
                Members
              </h1>
              <p className="text-[15px] leading-[20px] text-textSecondary mt-1">
                Manage who can access your workspace.
              </p>
            </div>
            <Button onClick={() => setInvite(true)}>
              <UserPlus size={16} />
              Add member
            </Button>
          </div>
          <div className="bg-panel rounded-[14px] border border-border overflow-hidden shadow-soft">
            {workspaceMembers.length === 0 && (
              <div className="p-6 text-center text-[15px] leading-[20px] text-textSecondary">
                No members yet.
              </div>
            )}
            {workspaceMembers.map((m) => (
              <div
                key={m.id}
                className="p-4 border-b border-border last:border-0 flex items-center gap-3"
              >
                <Avatar user={m} />
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] leading-[20px] font-semibold text-textPrimary truncate">
                    {m.name}{" "}
                    {m.id === user?.id && (
                      <span className="text-[12px] bg-accentTint text-accent px-2 py-0.5 rounded-full ml-1">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-[13px] leading-[18px] text-textSecondary truncate">
                    {m.email}
                  </div>
                </div>
                <select className="min-h-[36px] rounded-[10px] border border-border bg-panelAlt text-[13px] px-2.5 text-textPrimary">
                  <option>{m.id === user?.id ? "Owner" : "Member"}</option>
                  <option>Admin</option>
                  <option>Member</option>
                </select>
                <button
                  type="button"
                  className="min-h-[44px] px-2 text-[13px] font-medium text-danger hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </main>
        {invite && (
          <Modal
            title="Add a member"
            onClose={() => {
              setInvite(false);
              setSearchEmail("");
              setSearchResult(null);
              setSearchError("");
              setInviteSent(false);
            }}
          >
            <div className="p-5 space-y-4">
              <p className="text-[15px] leading-[20px] text-textSecondary">
                Search by the email they used to sign up.
              </p>
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="teammate@company.com"
                  className="flex-1 min-h-[44px] px-3.5 bg-panel border border-border rounded-[10px] text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
                />
                <Button onClick={handleSearch} disabled={searching}>
                  {searching ? "..." : "Search"}
                </Button>
              </div>
              {searchError && (
                <p className="text-[13px] leading-[18px] text-danger">
                  {searchError}
                </p>
              )}
              {searchResult && (
                <div className="flex items-center justify-between gap-3 bg-panel border border-border rounded-[14px] p-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar user={searchResult} />
                    <div className="min-w-0">
                      <div className="text-[15px] leading-[20px] font-semibold truncate">
                        {searchResult.name}
                      </div>
                      <div className="text-[13px] leading-[18px] text-textSecondary truncate">
                        {searchResult.email}
                      </div>
                    </div>
                  </div>
                  <Button onClick={handleAdd}>
                    <UserPlus size={15} />
                    Add
                  </Button>
                </div>
              )}
              {inviteSent && (
                <p className="text-[13px] leading-[18px] text-success font-medium">
                  Invite sent! They'll see it in their notifications.
                </p>
              )}
              <div className="flex justify-end pt-2">
                <Button variant="secondary" onClick={() => setInvite(false)}>
                  Close
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </AppLayout>
    );
  }

  return (
    <AppLayout boardName="Settings">
      <main className="flex-1 overflow-y-auto p-4 sm:p-5 md:p-8 max-w-5xl w-full mx-auto">
        <div className="mb-6">
          <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-textPrimary">
            Settings
          </h1>
          <p className="text-[15px] leading-[20px] text-textSecondary mt-1">
            Manage your profile, account, notifications, appearance, and
            security.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Modular Settings Navigation */}
          <nav className="w-full md:w-60 shrink-0 bg-panel border border-border rounded-[14px] p-2 flex md:flex-col gap-1 overflow-x-auto shadow-soft">
            {SETTINGS_TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={cx(
                    "min-h-[44px] flex items-center gap-2.5 px-3 rounded-[10px] text-[15px] leading-[20px] font-medium whitespace-nowrap hig-transition text-left cursor-pointer",
                    active
                      ? "bg-btnBg text-btnFg font-semibold"
                      : "text-textPrimary hover:bg-nested",
                  )}
                >
                  <Icon
                    size={17}
                    className={cx(
                      "shrink-0",
                      active ? "text-btnFg" : "text-textSecondary",
                    )}
                  />
                  <span>{label}</span>
                </button>
              );
            })}

            <div className="hidden md:block my-1.5 border-t border-border" />

            <button
              type="button"
              onClick={() => {
                disconnectSocket();
                logout();
                navigate("/login");
              }}
              className="min-h-[44px] flex items-center gap-2.5 px-3 rounded-[10px] text-[15px] leading-[20px] font-medium text-danger hover:bg-danger/10 whitespace-nowrap hig-transition text-left cursor-pointer"
            >
              <LogOut size={17} className="shrink-0" />
              <span>Log out</span>
            </button>
          </nav>

          {/* Active Setting Module */}
          <div className="flex-1 min-w-0 w-full">
            {activeTab === "profile" && <ProfileSettings />}
            {activeTab === "account" && <AccountSettings />}
            {activeTab === "notifications" && <NotificationSettings />}
            {activeTab === "theme" && <ThemeSettings />}
            {activeTab === "security" && <SecuritySettings />}
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
