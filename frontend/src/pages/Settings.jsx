import { useState, useEffect,useRef } from "react";
import { usePulseStore } from "@/store/usePulseStore";
import { api } from "@/lib/api";
import AppLayout from "@/components/layout/AppLayout";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Toggle from "@/components/ui/Toggle";
import { Avatar } from "@/components/ui/Avatar";
// import { useState, useEffect, useRef } from "react";
import { UserPlus, X, Camera } from "lucide-react";
import { users as mockUsers } from "@/lib/mockData";
import {
  PROFESSION_OPTIONS,
  SOURCE_LABELS,
  ageFrom,
  resizeImage,
} from "@/lib/profile";

export default function Settings({ members = false }) {
  const {
    profile,
    updateProfile,
    user,
    workspaceMembers,
    fetchWorkspaceMembers,
   sendInvite,
  } = usePulseStore();
  // const [form, setForm] = useState(profile);
  const [invite, setInvite] = useState(false);
  const [connected, setConnected] = useState(false);

  const [searchEmail, setSearchEmail] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState("");
  const fileRef = useRef(null);
  const [form, setForm] = useState(() => toForm(user));
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  const today = new Date().toISOString().slice(0, 10);
  const isDirty = JSON.stringify(form) !== JSON.stringify(toForm(user));

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileMsg({ type: "error", text: "Please choose an image file." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileMsg({ type: "error", text: "Image must be under 5 MB." });
      return;
    }
    try {
      const url = await resizeImage(file);
      setForm((f) => ({ ...f, avatar_url: url }));
      setProfileMsg({ type: "", text: "" });
    } catch {
      setProfileMsg({
        type: "error",
        text: "Could not read that image. Try another one.",
      });
    }
  };

  const handleSaveProfile = async () => {
    setProfileMsg({ type: "", text: "" });
    if (!form.name.trim()) {
      setProfileMsg({ type: "error", text: "Name can't be empty." });
      return;
    }
    setSavingProfile(true);
    const result = await updateProfile({
      name: form.name.trim(),
      profession: form.profession || null,
      dob: form.dob || null,
      slack_id: form.slack_id.trim() || null,
      // send the photo only if it actually changed
      avatar_url:
        form.avatar_url !== (user?.avatar_url || "") ? form.avatar_url : null,
    });
    setSavingProfile(false);
    if (result.ok) {
      setForm(toForm(result.user));
      setProfileMsg({ type: "success", text: "Profile updated." });
    } else {
      setProfileMsg({ type: "error", text: result.error });
    }
  };

  useEffect(() => {
    if (members) fetchWorkspaceMembers();
  }, [members]);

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

  const [inviteSent, setInviteSent] = useState(false);

  const handleAdd = async () => {
    if (!searchResult) return;
    const ok = await sendInvite(searchResult.id);
    if (ok) {
      setInviteSent(true);
      setSearchResult(null);
    }
  };
  const inputCls =
    "w-full h-10 px-3 rounded-lg border border-border bg-panelAlt text-sm outline-none focus:ring-2 focus:ring-accent";
  const labelCls = "block text-xs font-semibold text-textSecondary mb-1.5";

  function toForm(u) {
    return {
      name: u?.name || "",
      profession: u?.profession || "",
      dob: u?.dob || "",
      slack_id: u?.slack_id || "",
      avatar_url: u?.avatar_url || "",
    };
  }

  if (members) {
    return (
      <AppLayout>
        <main className="p-6 md:p-8 max-w-4xl w-full">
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
                <div className="flex-1">
                  <div className="text-sm font-semibold">
                    {m.name}{" "}
                    {m.id === user?.id && (
                      <span className="text-[10px] bg-accent/50 px-1.5 py-0.5 rounded ml-1">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-textSecondary">{m.email}</div>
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
    
  <AppLayout>
    <main className="p-6 md:p-8 max-w-3xl w-full">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="text-sm text-textSecondary mt-1 mb-7">
        Make Pulse feel like your own workspace.
      </p>

      <section className="bg-panel rounded-xl border border-border p-5 mb-5">
        <h2 className="font-bold mb-4">Profile</h2>

        <div className="flex items-center gap-5 mb-6">
          <div className="relative shrink-0">
            <img
              src={form.avatar_url || mockUsers[0].avatar_url}
              alt="Profile"
              className="w-24 h-24 rounded-full object-cover border-4 border-panel shadow-medium"
            />
            <button
              onClick={() => fileRef.current?.click()}
              title="Change photo"
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-accent flex items-center justify-center shadow-soft hover:brightness-95"
            >
              <Camera size={15} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhoto}
            />
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-lg truncate">{user?.name}</div>
            <div className="text-xs text-textSecondary truncate">{user?.email}</div>
            <Button variant="outline" className="mt-3" onClick={() => fileRef.current?.click()}>
              <Camera size={14} />
              Change photo
            </Button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Full name</label>
            <input
              value={form.name}
              maxLength={100}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input
              value={user?.email || ""}
              readOnly
              title="Email is your login ID and can't be changed"
              className={`${inputCls} cursor-not-allowed opacity-60`}
            />
          </div>
          <div>
            <label className={labelCls}>Profession</label>
            <select
              value={form.profession}
              onChange={(e) => setForm({ ...form, profession: e.target.value })}
              className={inputCls}
            >
              <option value="">Select...</option>
              {PROFESSION_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Date of birth</label>
            <input
              type="date"
              value={form.dob}
              min="1930-01-01"
              max={today}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              className={inputCls}
            />
            {form.dob && (
              <p className="text-[11px] text-textSecondary mt-1">
                {ageFrom(form.dob)} years old
              </p>
            )}
          </div>
          <div>
            <label className={labelCls}>Slack ID</label>
            <input
              value={form.slack_id}
              maxLength={50}
              placeholder="Optional"
              onChange={(e) => setForm({ ...form, slack_id: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>How you found Pulse</label>
            <input
              value={SOURCE_LABELS[user?.referral_source] || "—"}
              readOnly
              className={`${inputCls} cursor-not-allowed opacity-60`}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 mt-5">
          <Button onClick={handleSaveProfile} disabled={!isDirty || savingProfile}>
            {savingProfile ? "Saving..." : "Save changes"}
          </Button>
          {isDirty && !savingProfile && (
            <Button
              variant="ghost"
              onClick={() => {
                setForm(toForm(user));
                setProfileMsg({ type: "", text: "" });
              }}
            >
              Discard
            </Button>
          )}
          {profileMsg.text && (
            <span
              className={`text-xs ml-1 ${
                profileMsg.type === "error" ? "text-danger" : "text-success"
              }`}
            >
              {profileMsg.text}
            </span>
          )}
        </div>
      </section>

      <section className="bg-panel rounded-xl border border-border p-5 mb-5">
        <h2 className="font-bold mb-1">Integrations</h2>
        <p className="text-xs text-textSecondary mb-4">
          Connect the tools your team already uses.
        </p>
        <div className="flex items-center justify-between bg-panelAlt rounded-lg p-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#CFDBD5] flex items-center justify-center font-bold">
              #
            </div>
            <div>
              <div className="text-sm font-semibold">Slack</div>
              <div className="text-xs text-textSecondary">
                Get updates where your team talks.
              </div>
            </div>
          </div>
          <Button
            variant={connected ? "outline" : "primary"}
            onClick={() => setConnected(!connected)}
          >
            {connected ? "Connected ✓" : "Connect Slack"}
          </Button>
        </div>
      </section>

      <section className="bg-panel rounded-xl border border-border p-5">
        <h2 className="font-bold mb-3">Preferences</h2>
        <Toggle label="Email notifications" detail="Get notified about assignments and mentions." />
        <Toggle label="Compact cards" detail="Show more information at a glance." />
        <Toggle label="Weekly progress digest" detail="A Monday summary of your workspace." />
      </section>
    </main>
  </AppLayout>
);
}
