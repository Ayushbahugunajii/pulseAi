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
        <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-4xl w-full">
          <div className="flex justify-between items-end mb-7">
            <div>
              <h1 className="text-2xl font-bold">Members</h1>
              <p className="text-sm text-textSecondary mt-1">
                Manage who can access your workspace.
              </p>
            </div>
            <Button onClick={() => setInvite(true)}>
              <UserPlus size={16} />
              Add member
            </Button>
          </div>
          <div className="bg-panel rounded-xl border border-border overflow-hidden">
            {workspaceMembers.length === 0 && (
              <div className="p-6 text-center text-sm text-textSecondary">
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
                  <div className="text-sm font-semibold truncate">
                    {m.name}{" "}
                    {m.id === user?.id && (
                      <span className="text-[10px] bg-accent/50 px-1.5 py-0.5 rounded ml-1">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-textSecondary truncate">{m.email}</div>
                </div>
                <select className="h-8 rounded border border-border bg-panelAlt text-xs px-2">
                  <option>{m.id === user?.id ? "Owner" : "Member"}</option>
                  <option>Admin</option>
                  <option>Member</option>
                </select>
                <button className="text-xs text-danger hover:underline">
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
            <div className="p-5">
              <p className="text-sm text-textSecondary mb-3">
                Search by the email they used to sign up.
              </p>
              <div className="flex gap-2">
                <input
                  autoFocus
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="teammate@company.com"
                  className="flex-1 h-10 px-3 bg-panelAlt border border-border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent"
                />
                <Button onClick={handleSearch} disabled={searching}>
                  {searching ? "..." : "Search"}
                </Button>
              </div>
              {searchError && (
                <p className="text-xs text-danger mt-3">{searchError}</p>
              )}
              {searchResult && (
                <div className="mt-4 flex items-center justify-between bg-panelAlt rounded-lg p-3">
                  <div className="flex items-center gap-3">
                    <Avatar user={searchResult} />
                    <div>
                      <div className="text-sm font-semibold">
                        {searchResult.name}
                      </div>
                      <div className="text-xs text-textSecondary">
                        {searchResult.email}
                      </div>
                    </div>
                  </div>
                  <Button onClick={handleAdd}>
                    <UserPlus size={14} />
                    Add
                  </Button>
                </div>
              )}
              {inviteSent && (
                <p className="text-xs text-success mt-3">
                  Invite sent! They'll see it in their notifications.
                </p>
              )}
              <div className="flex justify-end gap-2 mt-5">
                <Button variant="outline" onClick={() => setInvite(false)}>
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
      <main className="flex-1 overflow-y-auto p-5 md:p-8 max-w-5xl w-full mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm text-textSecondary mt-1">
            Manage your profile, account, notifications, appearance, and security.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Modular Settings Navigation */}
          <nav className="w-full md:w-56 shrink-0 bg-panel border border-border rounded-xl p-2 flex md:flex-col gap-1 overflow-x-auto">
            {SETTINGS_TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={cx(
                    "flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors text-left cursor-pointer",
                    active
                      ? "bg-accent/25 text-textPrimary font-semibold border-l-2 border-accent"
                      : "text-textSecondary hover:bg-nested hover:text-textPrimary"
                  )}
                >
                  <Icon size={16} className="shrink-0" />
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
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-danger hover:bg-danger/10 whitespace-nowrap transition-colors text-left cursor-pointer"
            >
              <LogOut size={16} className="shrink-0" />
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
