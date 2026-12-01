import { useState, useEffect } from "react";
import {
  X,
  Search,
  UserPlus,
  Users,
  Check,
  Clock,
  Sparkles,
  LogOut,
  Hash,
  Lock,
} from "lucide-react";
import { api } from "@/lib/api";

export function UserSearchList({
  currentUserId,
  workspaceMembers = [],
  existingMemberIds = new Set(),
  pendingInviteIds = new Set(),
  actionLabel = "Message",
  onAction,
  placeholder = "Search registered users by name or email...",
  autoFocus = true,
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(workspaceMembers.filter((m) => m.id !== currentUserId));
      setSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const users = await api.searchAllUsers(trimmed);
        setResults(Array.isArray(users) ? users : []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query, workspaceMembers, currentUserId]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
        />
        <input
          autoFocus={autoFocus}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-[#090B0E] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-hidden focus:border-[#F5CB5C]"
        />
      </div>

      <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
        {searching ? (
          <div className="py-6 text-center text-xs text-zinc-400">
            Searching Pulse AI users...
          </div>
        ) : results.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-400">
            {query.trim()
              ? `No registered users found matching "${query.trim()}"`
              : "Type a name or email to find Pulse AI users."}
          </div>
        ) : (
          results.map((u) => {
            const isMember = existingMemberIds.has(u.id);
            const isPending = pendingInviteIds.has(u.id);

            return (
              <div
                key={u.id}
                className="flex items-center justify-between gap-2 p-2 rounded-lg border border-white/10 bg-[#151A22] hover:bg-[#1C222D] transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {u.avatar_url ? (
                    <img
                      src={u.avatar_url}
                      alt=""
                      className="w-7 h-7 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-zinc-100 uppercase shrink-0">
                      {u.name?.[0] || "U"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-100 truncate">
                      {u.name}
                    </p>
                    <p className="text-[11px] text-zinc-400 truncate">
                      {u.email}
                    </p>
                  </div>
                </div>

                {isMember ? (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold shrink-0">
                    <Check size={11} /> Member
                  </span>
                ) : isPending ? (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500/15 text-amber-400 text-[10px] font-semibold shrink-0">
                    <Clock size={11} /> Pending
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAction(u)}
                    className="px-2.5 py-1 rounded-md bg-[#F5CB5C] text-[#111317] hover:brightness-105 text-[11px] font-bold shrink-0 cursor-pointer"
                  >
                    {actionLabel}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function CreateGroupModal({
  open,
  onClose,
  onCreateGroup,
  onCreateBoardChannel,
  boards = [],
}) {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [mode, setMode] = useState("group"); // "group" | "board"
  const [boardId, setBoardId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName("");
      setTopic("");
      setMode("group");
      setBoardId(boards[0]?.id || "");
      setError("");
    }
  }, [open, boards]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "board") {
        if (!boardId) {
          setError("Please choose a board");
          setSubmitting(false);
          return;
        }
        await onCreateBoardChannel(boardId);
      } else {
        if (!name.trim()) {
          setError("Group name is required");
          setSubmitting(false);
          return;
        }
        await onCreateGroup({ name: name.trim(), topic: topic.trim() });
      }
      onClose();
    } catch (err) {
      setError(err.message || "Failed to create group");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#11141B] border border-white/10 rounded-xl w-full max-w-md p-5 shadow-2xl animate-fade-in text-zinc-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#F5CB5C]" />
            <h3 className="text-sm font-bold text-zinc-100">
              Create a Group / Channel
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-100"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {boards.length > 0 && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#090B0E] border border-white/10">
              <button
                type="button"
                onClick={() => setMode("group")}
                className={`py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  mode === "group"
                    ? "bg-[#1B202B] text-zinc-100 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Manual Group
              </button>
              <button
                type="button"
                onClick={() => setMode("board")}
                className={`py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                  mode === "board"
                    ? "bg-[#1B202B] text-zinc-100 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Sparkles size={12} className="text-[#F5CB5C]" />
                Board Channel (Free)
              </button>
            </div>
          )}

          {mode === "board" ? (
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Select Board
              </label>
              <select
                value={boardId}
                onChange={(e) => setBoardId(e.target.value)}
                className="w-full bg-[#090B0E] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-100 focus:outline-hidden focus:border-[#F5CB5C]"
              >
                {boards.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-zinc-400 mt-1.5">
                Creates a dedicated Sipper channel for this board. Free users can invite members manually; Premium users can enable Auto-Sync.
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Group Name
                </label>
                <div className="relative">
                  <Hash
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    autoFocus
                    type="text"
                    required
                    placeholder="e.g. Sprint Planning"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#090B0E] border border-white/10 rounded-lg pl-8 pr-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-hidden focus:border-[#F5CB5C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Topic / Description (Optional)
                </label>
                <input
                  type="text"
                  placeholder="What will your group collaborate on?"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-[#090B0E] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-hidden focus:border-[#F5CB5C]"
                />
              </div>

              <div className="p-2.5 rounded-lg bg-[#090B0E] border border-white/10 text-[11px] text-zinc-400 flex items-center gap-2">
                <Lock size={13} className="text-[#F5CB5C] shrink-0" />
                <span>
                  After creating the group, use <b className="text-zinc-200">Invite Members</b> — teammates join once they accept your invitation.
                </span>
              </div>
            </>
          )}

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-white/10 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-3.5 py-1.5 rounded-lg bg-[#F5CB5C] text-[#111317] font-bold text-xs hover:brightness-105 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Creating..." : mode === "board" ? "Create Board Channel" : "Create Group"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function InviteMembersModal({
  open,
  channel,
  currentUserId,
  workspaceMembers = [],
  onClose,
  onInvited,
}) {
  const [pendingInvites, setPendingInvites] = useState([]);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!open || !channel?.id) return;
    setStatusMsg({ type: "", text: "" });
    api
      .getChannelMembers(channel.id)
      .then((res) => setPendingInvites(res.pendingInvites || []))
      .catch(() => setPendingInvites([]));
  }, [open, channel?.id]);

  if (!open || !channel) return null;

  const existingMemberIds = new Set((channel.members || []).map((m) => m.id));
  const pendingInviteIds = new Set(pendingInvites.map((p) => p.invited_user_id));

  const handleInvite = async (targetUser) => {
    setStatusMsg({ type: "", text: "" });
    try {
      const inv = await api.inviteToSlackChannel(channel.id, targetUser.id);
      setPendingInvites((prev) => [inv, ...prev]);
      setStatusMsg({
        type: "success",
        text: `Invitation sent to ${targetUser.name} (${targetUser.email}). They will join after accepting.`,
      });
      if (onInvited) onInvited(inv);
    } catch (err) {
      setStatusMsg({ type: "error", text: err.message });
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#11141B] border border-white/10 rounded-xl w-full max-w-md p-5 shadow-2xl animate-fade-in text-zinc-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <UserPlus size={16} className="text-[#F5CB5C]" />
            <h3 className="text-sm font-bold text-zinc-100">
              Invite Members to #{channel.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-100"
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-xs text-zinc-400 mb-3">
          Search registered Pulse AI users by name or email. Members join only after accepting the invitation.
        </p>

        <UserSearchList
          currentUserId={currentUserId}
          workspaceMembers={workspaceMembers}
          existingMemberIds={existingMemberIds}
          pendingInviteIds={pendingInviteIds}
          actionLabel="Invite"
          onAction={handleInvite}
        />

        {statusMsg.text && (
          <p
            className={`text-xs mt-3 ${
              statusMsg.type === "error" ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {statusMsg.text}
          </p>
        )}

        <div className="flex justify-end mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-white/10 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddWithMeModal({
  targetUser,
  channels = [],
  currentUserId,
  workspaceId,
  onClose,
  onSuccess,
}) {
  const [newGroupName, setNewGroupName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!targetUser) return null;

  const eligibleGroups = channels.filter(
    (c) =>
      c.type !== "direct" &&
      (c.created_by === currentUserId || c.type !== "group") &&
      !(c.members || []).some((m) => m.id === targetUser.id)
  );

  const handleInviteToExisting = async (channel) => {
    setLoading(true);
    setError("");
    try {
      await api.inviteToSlackChannel(channel.id, targetUser.id);
      onSuccess(`Invited ${targetUser.name} to #${channel.name}!`);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAndInvite = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    setLoading(true);
    setError("");
    try {
      await api.createSlackGroup({
        workspaceId,
        name: newGroupName.trim(),
        inviteeIds: [targetUser.id],
      });
      onSuccess(`Created "${newGroupName.trim()}" and invited ${targetUser.name}!`);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#11141B] border border-white/10 rounded-xl w-full max-w-md p-5 shadow-2xl animate-fade-in text-zinc-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-zinc-100">
            Add {targetUser.name} with Me
          </h3>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-100"
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-xs text-zinc-400 mb-3">
          Invite <b className="text-zinc-200">{targetUser.name}</b> ({targetUser.email}) to an existing group or start a new group together.
        </p>

        {eligibleGroups.length > 0 && (
          <div className="mb-4">
            <div className="text-[11px] font-semibold text-zinc-400 mb-1.5">
              Your Groups & Channels
            </div>
            <div className="max-h-40 overflow-y-auto space-y-1.5">
              {eligibleGroups.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  disabled={loading}
                  onClick={() => handleInviteToExisting(ch)}
                  className="w-full flex items-center justify-between p-2 rounded-lg bg-[#090B0E] hover:bg-[#191E28] border border-white/10 text-xs text-left transition-colors cursor-pointer"
                >
                  <span className="font-semibold text-zinc-100 truncate">
                    #{ch.name}
                  </span>
                  <span className="text-[#F5CB5C] font-semibold shrink-0 ml-2">
                    Invite
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleCreateAndInvite} className="space-y-2.5 pt-2 border-t border-white/10">
          <label className="block text-[11px] font-semibold text-zinc-400">
            Or create a new group & invite {targetUser.name}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder={`e.g. Team with ${targetUser.name.split(" ")[0]}`}
              className="flex-1 bg-[#090B0E] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-hidden focus:border-[#F5CB5C]"
            />
            <button
              type="submit"
              disabled={loading || !newGroupName.trim()}
              className="px-3 py-1.5 rounded-lg bg-[#F5CB5C] text-[#111317] font-bold text-xs hover:brightness-105 disabled:opacity-50 cursor-pointer"
            >
              Create & Invite
            </button>
          </div>
        </form>

        {error && <p className="text-xs text-rose-400 mt-2">{error}</p>}

        <div className="flex justify-end mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-white/10 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export function LeaveGroupModal({ channel, onClose, onConfirm, leaving }) {
  if (!channel) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#11141B] border border-white/10 rounded-xl w-full max-w-sm p-5 shadow-2xl animate-fade-in text-zinc-100">
        <div className="flex items-center gap-2 mb-2 text-rose-400">
          <LogOut size={18} />
          <h3 className="text-sm font-bold text-zinc-100">
            Leave #{channel.name}?
          </h3>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed mb-4">
          You will leave this group and stop receiving messages from it. You can only rejoin if invited again. Leaving a group will <b className="text-zinc-200">not</b> sign you out of Pulse AI.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={leaving}
            className="px-3 py-1.5 rounded-lg border border-white/10 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={leaving}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer"
          >
            {leaving ? "Leaving..." : "Leave Group"}
          </button>
        </div>
      </div>
    </div>
  );
}
