import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Hash,
  Lock,
  Plus,
  Search,
  Smile,
  Paperclip,
  Send,
  MessageSquare,
  Pin,
  Edit2,
  Trash2,
  X,
  Users,
  CheckSquare,
  FileText,
  Download,
  Maximize2,
  Minimize2,
  AlertCircle,
  UserPlus,
  Ban,
  Check,
  LogOut,
  DoorOpen,
  ShieldAlert,
  Sparkles,
  Crown,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowLeft,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { api, BACKEND_ORIGIN } from "@/lib/api";
import { getSocket, disconnectSocket } from "@/lib/socket";
import SipperLogo from "@/components/ui/SipperLogo";
import {
  UserSearchList,
  CreateGroupModal,
  InviteMembersModal,
  AddWithMeModal,
  LeaveGroupModal,
} from "@/components/slack/SipperModals";

const EMOJI_LIST = ["👍", "❤️", "🔥", "🚀", "🎉", "😄", "👀", "🙌", "💯", "✅"];

export default function SipperWorkspace({ isModal = false, onClose }) {
  const navigate = useNavigate();
  const {
    user,
    workspace,
    boards,
    fetchBoards,
    plan,
    fetchPlan,
    openUpgradeModal,
    setSlackUnreadTotal,
    sipperRefreshTick,
    fetchNotifications,
    logout,
  } = usePulseStore();

  const [channels, setChannels] = useState([]);
  const [channelsLoaded, setChannelsLoaded] = useState(false);
  const [activeChannelId, setActiveChannelId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [inputContent, setInputContent] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isMaximized, setIsMaximized] = useState(true);

  // Collapsible Sipper sidebar (Priority 8)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Presence & typing
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState(new Map());

  // Right drawers
  const [activeThreadMessage, setActiveThreadMessage] = useState(null);
  const [threadMessages, setThreadMessages] = useState([]);
  const [threadInput, setThreadInput] = useState("");
  const [showPinned, setShowPinned] = useState(false);
  const [pinnedMessages, setPinnedMessages] = useState([]);
  const [showMembersPanel, setShowMembersPanel] = useState(false);

  // Search messages
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Group / DM / Invite / Block / Leave / Auto-Sync
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [justCreatedGroupId, setJustCreatedGroupId] = useState(null);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [workspaceMembers, setWorkspaceMembers] = useState([]);
  const [leaveConfirmChannel, setLeaveConfirmChannel] = useState(null);
  const [leavingGroup, setLeavingGroup] = useState(false);
  const [togglingAutoSync, setTogglingAutoSync] = useState(false);

  // Context Menu on right-click of member name
  const [contextMenu, setContextMenu] = useState(null);
  const [addWithMeUser, setAddWithMeUser] = useState(null);

  // Task Modals
  const [taskModalMessage, setTaskModalMessage] = useState(null);
  const [taskBoardId, setTaskBoardId] = useState("");
  const [taskListId, setTaskListId] = useState("");
  const [taskLists, setTaskLists] = useState([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [showShareTaskModal, setShowShareTaskModal] = useState(false);

  // Edit message
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editContent, setEditContent] = useState("");

  // @Mention autocomplete
  const [showMentionList, setShowMentionList] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("");

  // Emoji pickers & Banners
  const [emojiPickerMessageId, setEmojiPickerMessageId] = useState(null);
  const [showMainEmojiPicker, setShowMainEmojiPicker] = useState(false);
  const [alertNotification, setAlertNotification] = useState(null);
  const [statusBanner, setStatusBanner] = useState("");
  const [sendError, setSendError] = useState("");

  const messagesEndRef = useRef(null);
  const threadEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const activeChannel = channels.find((c) => c.id === activeChannelId);
  const isPremium = Boolean(plan?.is_premium);
  const autoSyncEnabled = Boolean(plan?.auto_sync_sipper);

  const showFeedback = (msg) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(""), 4500);
  };

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };

  const loadChannels = async (selectId = null) => {
    if (!user?.id) return;
    const wsId = workspace?.id || "global";
    try {
      const data = await api.getSlackChannels(wsId, user.id);
      setChannels(data);
      setChannelsLoaded(true);

      const totalUnread = data.reduce((acc, c) => acc + (Number(c.unread_count) || 0), 0);
      setSlackUnreadTotal(totalUnread);

      if (selectId) {
        setActiveChannelId(selectId);
      } else if (activeChannelId && data.some((c) => c.id === activeChannelId)) {
        // Keep current selection intact (preserves chat across collapse/expand & refreshes)
      } else if (data.length > 0) {
        setActiveChannelId(data[0].id);
      } else {
        setActiveChannelId(null);
      }
    } catch (err) {
      console.error("Failed to load Sipper channels:", err);
      setChannelsLoaded(true);
    }
  };

  const loadPendingInvites = async () => {
    if (!user?.id) return;
    try {
      const list = await api.getPendingSlackInvites();
      setPendingInvites(Array.isArray(list) ? list : []);
    } catch {
      setPendingInvites([]);
    }
  };

  const loadMembers = async () => {
    if (!workspace?.id) return;
    try {
      const members = await api.getWorkspaceMembers(workspace.id);
      setWorkspaceMembers(members);
    } catch (err) {
      console.error("Failed to load workspace members:", err);
    }
  };

  const loadMessages = async (channelId) => {
    if (!channelId) return;
    setLoading(true);
    setSendError("");
    try {
      const data = await api.getSlackMessages(channelId);
      setMessages(data);
      setLoading(false);
      setTimeout(() => scrollToBottom(false), 50);

      await api.markSlackRead(channelId, {});
      setChannels((prev) =>
        prev.map((c) => (c.id === channelId ? { ...c, unread_count: 0 } : c))
      );
    } catch (err) {
      console.error("Failed to load messages:", err);
      setLoading(false);
    }
  };

  const loadThread = async (parentId) => {
    if (!activeChannelId || !parentId) return;
    try {
      const data = await api.getSlackMessages(activeChannelId, { parentId });
      setThreadMessages(data);
      setTimeout(() => threadEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch (err) {
      console.error("Failed to load thread:", err);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadChannels();
      loadPendingInvites();
      loadMembers();
      if (boards.length === 0) fetchBoards();
    }
  }, [user?.id, workspace?.id, sipperRefreshTick]);

  useEffect(() => {
    if (activeChannelId) {
      loadMessages(activeChannelId);
      setActiveThreadMessage(null);
      setShowPinned(false);
    } else {
      setMessages([]);
    }
  }, [activeChannelId]);

  useEffect(() => {
    if (!contextMenu) return;
    const close = () => setContextMenu(null);
    const onKey = (e) => e.key === "Escape" && setContextMenu(null);
    window.addEventListener("click", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [contextMenu]);

  // Socket.IO live sync
  useEffect(() => {
    if (!user?.id) return;
    const socket = getSocket();

    socket.emit("user:online", { userId: user.id, workspaceId: workspace?.id });

    const handlePresenceList = (userIds) => setOnlineUsers(new Set(userIds));

    const handlePresenceUpdate = ({ userId, status }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        if (status === "online") next.add(userId);
        else next.delete(userId);
        return next;
      });
    };

    const handleNewMessage = (msg) => {
      if (msg.channel_id === activeChannelId) {
        if (msg.parent_id) {
          setThreadMessages((prev) => [...prev, msg]);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === msg.parent_id
                ? {
                    ...m,
                    reply_count: (Number(m.reply_count) || 0) + 1,
                    latest_reply_at: msg.created_at,
                  }
                : m
            )
          );
        } else {
          setMessages((prev) =>
            prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
          );
          setTimeout(() => scrollToBottom(true), 50);
        }
      } else {
        setChannels((prev) =>
          prev.map((c) =>
            c.id === msg.channel_id
              ? { ...c, unread_count: (Number(c.unread_count) || 0) + 1 }
              : c
          )
        );
      }
    };

    const handleMessageUpdated = (updated) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m))
      );
      setThreadMessages((prev) =>
        prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m))
      );
    };

    const handleMessageDeleted = ({ messageId }) => {
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
      setThreadMessages((prev) => prev.filter((m) => m.id !== messageId));
    };

    const handleReactionUpdated = ({ messageId, reactions }) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, reactions } : m))
      );
      setThreadMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, reactions } : m))
      );
    };

    const handleMessagePinned = ({ id, is_pinned }) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, is_pinned } : m))
      );
    };

    const handleUserTyping = ({ channelId, userId, userName }) => {
      if (channelId === activeChannelId && userId !== user.id) {
        setTypingUsers((prev) => new Map(prev).set(userId, userName));
      }
    };

    const handleUserStoppedTyping = ({ channelId, userId }) => {
      if (channelId === activeChannelId) {
        setTypingUsers((prev) => {
          const next = new Map(prev);
          next.delete(userId);
          return next;
        });
      }
    };

    const handleTaskNotification = (data) => {
      setAlertNotification(data);
      setTimeout(() => setAlertNotification(null), 5000);
    };

    const handleChannelCreated = () => loadChannels();
    const handleChannelInvite = () => {
      loadPendingInvites();
      fetchNotifications();
    };
    const handleMemberChange = () => loadChannels();

    socket.on("presence:list", handlePresenceList);
    socket.on("presence:update", handlePresenceUpdate);
    socket.on("message:new", handleNewMessage);
    socket.on("message:updated", handleMessageUpdated);
    socket.on("message:deleted", handleMessageDeleted);
    socket.on("reaction:updated", handleReactionUpdated);
    socket.on("message:pinned", handleMessagePinned);
    socket.on("user:typing", handleUserTyping);
    socket.on("user:stopped_typing", handleUserStoppedTyping);
    socket.on("task:notification", handleTaskNotification);
    socket.on("channel:created", handleChannelCreated);
    socket.on("channel:invite", handleChannelInvite);
    socket.on("channel:member_joined", handleMemberChange);
    socket.on("channel:member_left", handleMemberChange);

    return () => {
      socket.off("presence:list", handlePresenceList);
      socket.off("presence:update", handlePresenceUpdate);
      socket.off("message:new", handleNewMessage);
      socket.off("message:updated", handleMessageUpdated);
      socket.off("message:deleted", handleMessageDeleted);
      socket.off("reaction:updated", handleReactionUpdated);
      socket.off("message:pinned", handleMessagePinned);
      socket.off("user:typing", handleUserTyping);
      socket.off("user:stopped_typing", handleUserStoppedTyping);
      socket.off("task:notification", handleTaskNotification);
      socket.off("channel:created", handleChannelCreated);
      socket.off("channel:invite", handleChannelInvite);
      socket.off("channel:member_joined", handleMemberChange);
      socket.off("channel:member_left", handleMemberChange);
    };
  }, [user?.id, activeChannelId, workspace?.id]);

  useEffect(() => {
    if (!activeChannelId) return;
    const socket = getSocket();
    socket.emit("join:channel", { channelId: activeChannelId });
    return () => {
      socket.emit("leave:channel", { channelId: activeChannelId });
    };
  }, [activeChannelId]);

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if ((!inputContent.trim() && !selectedFile) || !activeChannelId) return;

    setSendError("");
    const contentBackup = inputContent;
    try {
      const formData = new FormData();
      formData.append("content", inputContent.trim());
      if (selectedFile) formData.append("file", selectedFile);

      setInputContent("");
      setSelectedFile(null);
      setShowMentionList(false);

      const socket = getSocket();
      socket.emit("typing:stop", { channelId: activeChannelId, userId: user.id });

      await api.sendSlackMessage(activeChannelId, formData);
    } catch (err) {
      setInputContent(contentBackup);
      setSendError(err.message || "Failed to send message");
    }
  };

  const handleSendThreadReply = async (e) => {
    if (e) e.preventDefault();
    if (!threadInput.trim() || !activeThreadMessage) return;
    try {
      const formData = new FormData();
      formData.append("content", threadInput.trim());
      formData.append("parentId", activeThreadMessage.id);

      setThreadInput("");
      await api.sendSlackMessage(activeChannelId, formData);
    } catch (err) {
      setSendError(err.message || "Failed to send thread reply");
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputContent(val);

    const socket = getSocket();
    if (val.trim()) {
      socket.emit("typing:start", {
        channelId: activeChannelId,
        userId: user.id,
        userName: user.name,
      });
    } else {
      socket.emit("typing:stop", { channelId: activeChannelId, userId: user.id });
    }

    const lastWord = val.split(/\s+/).pop();
    if (lastWord.startsWith("@")) {
      setShowMentionList(true);
      setMentionFilter(lastWord.slice(1).toLowerCase());
    } else {
      setShowMentionList(false);
    }
  };

  const handleSelectMention = (memberName) => {
    const words = inputContent.split(/\s+/);
    words.pop();
    words.push(`@${memberName} `);
    setInputContent(words.join(" "));
    setShowMentionList(false);
    textareaRef.current?.focus();
  };

  const handleReaction = async (messageId, emoji) => {
    try {
      setEmojiPickerMessageId(null);
      setShowMainEmojiPicker(false);
      await api.toggleSlackReaction(messageId, { emoji, channelId: activeChannelId });
    } catch (err) {
      console.error("Failed to toggle reaction:", err);
    }
  };

  const handleTogglePin = async (messageId) => {
    try {
      await api.toggleSlackPin(messageId);
    } catch (err) {
      console.error("Failed to toggle pin:", err);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    try {
      await api.deleteSlackMessage(messageId, { channelId: activeChannelId });
    } catch (err) {
      console.error("Failed to delete message:", err);
    }
  };

  const handleSaveEdit = async (messageId) => {
    if (!editContent.trim()) return;
    try {
      await api.updateSlackMessage(messageId, { content: editContent.trim() });
      setEditingMessageId(null);
      setEditContent("");
    } catch (err) {
      console.error("Failed to edit message:", err);
    }
  };

  const handleOpenThread = (msg) => {
    setActiveThreadMessage(msg);
    setShowPinned(false);
    setShowMembersPanel(false);
    setIsSearching(false);
    loadThread(msg.id);
  };

  const handleTogglePinnedPanel = async () => {
    if (!showPinned) {
      try {
        const pins = await api.getSlackPins(activeChannelId);
        setPinnedMessages(pins);
        setShowPinned(true);
        setActiveThreadMessage(null);
        setShowMembersPanel(false);
        setIsSearching(false);
      } catch (err) {
        console.error("Failed to fetch pins:", err);
      }
    } else {
      setShowPinned(false);
    }
  };

  const handleToggleMembersPanel = () => {
    const next = !showMembersPanel;
    setShowMembersPanel(next);
    if (next) {
      setActiveThreadMessage(null);
      setShowPinned(false);
      setIsSearching(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || !workspace?.id) return;
    setIsSearching(true);
    setActiveThreadMessage(null);
    setShowPinned(false);
    setShowMembersPanel(false);
    try {
      const results = await api.searchSlack(workspace.id, searchQuery, user.id);
      setSearchResults(results);
    } catch (err) {
      console.error("Failed to search:", err);
    }
  };

  const handleCreateManualGroup = async ({ name, topic }) => {
    const created = await api.createSlackChannel({
      workspaceId: workspace.id,
      name,
      topic,
      type: "group",
    });
    setJustCreatedGroupId(created.id);
    await loadChannels(created.id);
    showFeedback(`Group "${created.name}" created! Use "Invite Members" to add teammates.`);
  };

  const handleCreateBoardChannel = async (boardId) => {
    const created = await api.createBoardSlackChannel(boardId);
    await loadChannels(created.id);
    showFeedback(`Channel "#${created.name}" created!`);
  };

  const handleToggleAutoSync = async () => {
    if (!isPremium) {
      openUpgradeModal(
        "Automatically add board members to their associated Sipper channel. No need to invite members manually."
      );
      return;
    }
    if (!workspace?.id) return;
    setTogglingAutoSync(true);
    try {
      await api.toggleSlackAutoSync(workspace.id, !autoSyncEnabled);
      await fetchPlan();
      await loadChannels(activeChannelId);
      showFeedback(
        !autoSyncEnabled
          ? "Automatic board member synchronization enabled!"
          : "Automatic board member synchronization paused."
      );
    } catch (err) {
      if (err.code === "PLAN_LIMIT") {
        openUpgradeModal(err.message);
      } else {
        showFeedback(err.message || "Could not update auto-sync");
      }
    } finally {
      setTogglingAutoSync(false);
    }
  };

  const handleStartDM = async (otherUserId) => {
    if (!user?.id || !otherUserId) return;
    try {
      const dmChannel = await api.getOrCreateSlackDM({
        workspaceId: workspace?.id || "global",
        otherUserId,
      });
      setShowAddMemberModal(false);
      await loadChannels(dmChannel.id);
    } catch (err) {
      showFeedback(err.message || "Could not start conversation");
    }
  };

  const handleAcceptInvite = async (inviteId) => {
    try {
      const res = await api.acceptSlackInvite(inviteId);
      setPendingInvites((prev) => prev.filter((i) => i.id !== inviteId));
      await loadChannels(res?.channel?.id);
      fetchNotifications();
      showFeedback(`Joined #${res?.channel?.name || "group"}!`);
    } catch (err) {
      showFeedback(err.message);
    }
  };

  const handleRejectInvite = async (inviteId) => {
    try {
      await api.rejectSlackInvite(inviteId);
      setPendingInvites((prev) => prev.filter((i) => i.id !== inviteId));
      fetchNotifications();
    } catch (err) {
      showFeedback(err.message);
    }
  };

  const handleConfirmLeaveGroup = async () => {
    if (!leaveConfirmChannel) return;
    setLeavingGroup(true);
    try {
      const leavingId = leaveConfirmChannel.id;
      const leavingName = leaveConfirmChannel.name;
      await api.leaveSlackChannel(leavingId);
      setLeaveConfirmChannel(null);
      setShowMembersPanel(false);
      const remaining = channels.filter((c) => c.id !== leavingId);
      setChannels(remaining);
      setActiveChannelId(remaining[0]?.id || null);
      showFeedback(`You left #${leavingName}.`);
    } catch (err) {
      showFeedback(err.message || "Could not leave group");
    } finally {
      setLeavingGroup(false);
    }
  };

  const openMemberContextMenu = (e, targetUser) => {
    if (!targetUser || !targetUser.id || targetUser.id === user?.id) return;
    e.preventDefault();
    e.stopPropagation();
    const menuWidth = 190;
    const menuHeight = 148;
    const x = Math.min(e.clientX, window.innerWidth - menuWidth - 12);
    const y = Math.min(e.clientY, window.innerHeight - menuHeight - 12);
    setContextMenu({ x, y, targetUser });
  };

  const handleToggleBlock = async (targetUser) => {
    if (!targetUser?.id) return;
    const currentlyBlocked = isUserBlockedByMe(targetUser.id);
    try {
      if (currentlyBlocked) {
        await api.unblockSlackUser(targetUser.id);
        showFeedback(`Unblocked ${targetUser.name}.`);
      } else {
        await api.blockSlackUser(targetUser.id);
        showFeedback(`Blocked ${targetUser.name}.`);
      }
      await loadChannels(activeChannelId);
    } catch (err) {
      showFeedback(err.message);
    }
  };

  const isUserBlockedByMe = (targetId) => {
    if (!targetId) return false;
    return channels.some(
      (c) =>
        (c.otherUserId === targetId && c.is_blocked_by_me) ||
        (c.members || []).some((m) => m.id === targetId && m.is_blocked_by_me)
    );
  };

  const handleAccountLogout = () => {
    disconnectSocket();
    logout();
    navigate("/login");
  };

  const handleOpenTaskModal = (msg) => {
    setTaskModalMessage(msg);
    setTaskTitle((msg.content || "").slice(0, 80));
    if (boards.length > 0) {
      setTaskBoardId(boards[0].id);
      loadBoardLists(boards[0].id);
    }
  };

  const loadBoardLists = async (bId) => {
    try {
      const lists = await api.getLists(bId);
      setTaskLists(lists);
      if (lists.length > 0) setTaskListId(lists[0].id);
    } catch (err) {
      console.error("Failed to load lists:", err);
    }
  };

  const handleConvertMessageToTask = async (e) => {
    e.preventDefault();
    if (!taskModalMessage || !taskListId) return;
    try {
      await api.convertSlackToTask({
        messageId: taskModalMessage.id,
        boardId: taskBoardId,
        listId: taskListId,
        title: taskTitle.trim(),
        description: taskModalMessage.content,
        channelId: activeChannelId,
      });
      setTaskModalMessage(null);
      loadMessages(activeChannelId);
    } catch (err) {
      console.error("Failed to convert message to task:", err);
    }
  };

  const handleShareTask = async (cardId, note = "") => {
    if (!activeChannelId || !cardId) return;
    try {
      await api.shareSlackTask({ channelId: activeChannelId, cardId, note });
      setShowShareTaskModal(false);
    } catch (err) {
      console.error("Failed to share task:", err);
    }
  };

  const renderMessageContent = (content) => {
    if (!content) return null;
    const parts = content.split(/(@\w+)/g);
    return parts.map((part, i) => {
      if (part.startsWith("@")) {
        const isSelf = part.slice(1).toLowerCase() === user?.name?.toLowerCase();
        return (
          <span
            key={i}
            className={`font-semibold px-1 py-0.5 rounded text-xs inline-block ${
              isSelf
                ? "bg-[#F5CB5C] text-[#111317] font-bold"
                : "bg-white/10 text-zinc-100"
            }`}
          >
            {part}
          </span>
        );
      }
      return part;
    });
  };

  const groupChannels = channels.filter(
    (c) => c.type === "public" || c.type === "private" || c.type === "group"
  );
  const dmChannels = channels.filter((c) => c.type === "direct");
  const isEmptyState = channelsLoaded && channels.length === 0;
  const activeMembers = activeChannel?.members || [];
  const canInviteToActive =
    activeChannel &&
    activeChannel.type !== "direct" &&
    (activeChannel.created_by === user?.id || isPremium);

  return (
    <div
      className={
        isModal
          ? `bg-[#090B0E] text-zinc-100 flex flex-col overflow-hidden transition-all duration-200 ${
              isMaximized
                ? "w-full h-full rounded-none border-0"
                : "w-[96vw] max-w-6xl h-[88vh] m-auto border border-white/10 rounded-xl shadow-2xl"
            }`
          : "flex-1 flex flex-col h-full min-h-0 bg-[#090B0E] text-zinc-100 overflow-hidden"
      }
    >
      {/* Top Sipper Header Bar (Dark/Black Theme) */}
      <div className="h-14 bg-[#0F131A] border-b border-white/10 flex items-center justify-between px-3 sm:px-4 shrink-0 select-none gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Collapsible Sipper Sidebar Toggle Button (Priority 8) */}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer shrink-0"
            title={sidebarCollapsed ? "Expand Sipper sidebar" : "Collapse Sipper sidebar"}
            aria-label={sidebarCollapsed ? "Expand Sipper sidebar" : "Collapse Sipper sidebar"}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>

          {!isModal && (
            <button
              type="button"
              onClick={() => navigate("/")}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-full bg-black hover:bg-zinc-900 border border-white/25 text-white text-[13px] leading-[18px] font-semibold transition-colors cursor-pointer shrink-0"
              title="Back to Pulse Dashboard"
            >
              <ArrowLeft size={15} className="text-white" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          )}

          <SipperLogo size={30} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm tracking-tight">
                Sipper
              </span>
              <span className="text-xs text-zinc-400 truncate hidden sm:inline">
                · {workspace?.name || "Pulse Workspace"}
              </span>
              <span className="hidden xs:flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 truncate">
              Signed in as <strong className="text-zinc-200">{user?.name}</strong>
            </p>
          </div>
        </div>

        {/* Quick Search */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              placeholder="Search messages, files, or tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch(e)}
              className="w-full bg-[#090B0E] border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-hidden focus:border-[#F5CB5C]"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddMemberModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F5CB5C]/15 hover:bg-[#F5CB5C]/25 text-[#F5CB5C] text-xs font-semibold transition-colors cursor-pointer"
            title="Search registered users & add member"
          >
            <UserPlus size={14} />
            <span className="hidden sm:inline">Add Member</span>
          </button>

          {/* Separate Pulse AI Account Logout Button */}
          <button
            type="button"
            onClick={handleAccountLogout}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-rose-500/15 hover:text-rose-400 hover:border-rose-500/30 text-xs font-medium text-zinc-300 transition-colors cursor-pointer"
            title="Log out of Pulse AI account"
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">Log out</span>
          </button>

          {isModal && (
            <>
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                title={isMaximized ? "Restore" : "Maximize"}
              >
                {isMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-md hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                title="Close"
              >
                <X size={18} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Status / Feedback Banner */}
      {statusBanner && (
        <div className="bg-[#F5CB5C]/15 border-b border-[#F5CB5C]/30 px-4 py-2 flex items-center justify-between text-xs text-zinc-100">
          <span className="font-medium flex items-center gap-2">
            <Check size={14} className="text-[#F5CB5C]" />
            {statusBanner}
          </span>
          <button onClick={() => setStatusBanner("")}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Task Notification Banner */}
      {alertNotification && (
        <div className="bg-[#F5CB5C]/15 border-b border-[#F5CB5C]/30 px-4 py-2 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2 text-xs text-zinc-100 font-medium">
            <AlertCircle size={15} className="text-[#F5CB5C]" />
            <span>
              Task Notification: <strong>{alertNotification.card?.title}</strong> was{" "}
              {alertNotification.type === "task_assigned" ? "assigned to you" : "updated"}!
            </span>
          </div>
          <button
            onClick={() => setAlertNotification(null)}
            className="text-zinc-400 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Content Body */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Collapsible Compact Sub-Sidebar (w-52 = 208px) */}
        <div
          className={`bg-[#0D1016] border-r border-white/10 flex flex-col shrink-0 overflow-y-auto select-none transition-all duration-200 ${
            sidebarCollapsed
              ? "w-0 overflow-hidden border-r-0 opacity-0 pointer-events-none"
              : "w-52 opacity-100"
          }`}
        >
          {/* Quick Member Search */}
          <div className="p-2 border-b border-white/10">
            <button
              type="button"
              onClick={() => setShowAddMemberModal(true)}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#090B0E] border border-white/10 text-[11px] text-zinc-400 hover:text-zinc-100 hover:border-[#F5CB5C]/60 transition-colors text-left cursor-pointer"
            >
              <Search size={12} className="shrink-0" />
              <span className="truncate flex-1">Search user / email</span>
            </button>
          </div>

          {/* Pending Group Invitations */}
          {pendingInvites.length > 0 && (
            <div className="p-2 border-b border-white/10 bg-[#F5CB5C]/5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#F5CB5C] mb-1.5">
                Group Invites ({pendingInvites.length})
              </div>
              <div className="space-y-1.5">
                {pendingInvites.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-2 rounded-lg bg-[#151A22] border border-white/10 text-xs space-y-1.5"
                  >
                    <p className="text-[11px] leading-snug text-zinc-200">
                      <strong>{inv.inviter_name}</strong> invited you to{" "}
                      <strong>#{inv.channel_name}</strong>
                    </p>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleAcceptInvite(inv.id)}
                        className="flex-1 py-1 rounded bg-emerald-600 text-white font-semibold text-[10px] hover:bg-emerald-500 cursor-pointer"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectInvite(inv.id)}
                        className="flex-1 py-1 rounded bg-white/10 text-zinc-300 font-semibold text-[10px] hover:text-white cursor-pointer"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Channels & Groups Header */}
          <div className="px-3 py-2.5 border-b border-white/5 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Groups & Channels
            </span>
            <button
              onClick={() => setShowCreateGroup(true)}
              className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              title="Create Group or Channel"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Channels & Groups List */}
          <div className="p-1.5 space-y-0.5">
            {groupChannels.length === 0 ? (
              <div className="px-2 py-1.5 text-[11px] text-zinc-500 italic">
                No groups yet
              </div>
            ) : (
              groupChannels.map((ch) => {
                const isActive = ch.id === activeChannelId;
                const hasUnread = Number(ch.unread_count) > 0;
                return (
                  <button
                    key={ch.id}
                    onClick={() => setActiveChannelId(ch.id)}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs font-medium transition-colors text-left cursor-pointer ${
                      isActive
                        ? "bg-[#F5CB5C] text-[#111317] font-bold shadow-xs"
                        : hasUnread
                        ? "text-white font-bold hover:bg-white/5"
                        : "text-zinc-400 hover:text-zinc-100 hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      {ch.type === "private" ? (
                        <Lock size={12} className="shrink-0" />
                      ) : ch.type === "group" ? (
                        <Users size={12} className="shrink-0" />
                      ) : (
                        <Hash size={12} className="shrink-0" />
                      )}
                      <span className="truncate">{ch.name}</span>
                      {ch.board_id && (
                        <span
                          className={`text-[9px] px-1 rounded uppercase tracking-wider shrink-0 ${
                            isActive ? "bg-black/15" : "bg-white/10 text-zinc-300"
                          }`}
                          title="Linked to Pulse Board"
                        >
                          Board
                        </span>
                      )}
                    </span>
                    {hasUnread && !isActive && (
                      <span className="bg-[#F5CB5C] text-[#111317] text-[10px] font-bold px-1.5 rounded-full">
                        {ch.unread_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Direct Messages Header */}
          <div className="px-3 py-2.5 mt-1 border-t border-b border-white/5 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Direct Messages
            </span>
            <button
              onClick={() => setShowAddMemberModal(true)}
              className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              title="New Direct Message / Add Member"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Direct Messages List */}
          <div className="p-1.5 space-y-0.5">
            {dmChannels.length === 0 ? (
              <div className="px-2 py-1.5 text-[11px] text-zinc-500 italic">
                No direct chats yet
              </div>
            ) : (
              dmChannels.map((dm) => {
                const isActive = dm.id === activeChannelId;
                const isOnline = dm.otherUserId && onlineUsers.has(dm.otherUserId);
                const hasUnread = Number(dm.unread_count) > 0;

                return (
                  <button
                    key={dm.id}
                    onClick={() => setActiveChannelId(dm.id)}
                    onContextMenu={(e) =>
                      openMemberContextMenu(e, {
                        id: dm.otherUserId,
                        name: dm.displayName,
                        email: dm.otherUserEmail,
                      })
                    }
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs font-medium transition-colors text-left cursor-pointer ${
                      isActive
                        ? "bg-[#F5CB5C] text-[#111317] font-bold shadow-xs"
                        : hasUnread
                        ? "text-white font-bold hover:bg-white/5"
                        : "text-zinc-400 hover:text-zinc-100 hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="relative flex items-center justify-center shrink-0">
                        {dm.displayAvatar ? (
                          <img
                            src={dm.displayAvatar}
                            alt=""
                            className="w-5 h-5 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px] uppercase font-bold text-zinc-100">
                            {(dm.displayName || dm.name || "U")[0]}
                          </div>
                        )}
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-[#0D1016] ${
                            isOnline ? "bg-emerald-400" : "bg-zinc-600"
                          }`}
                        />
                      </span>
                      <span className="truncate">{dm.displayName || dm.name}</span>
                      {dm.is_blocked_by_me && (
                        <Ban size={11} className="text-rose-400 shrink-0" title="Blocked" />
                      )}
                    </span>
                    {hasUnread && !isActive && (
                      <span className="bg-[#F5CB5C] text-[#111317] text-[10px] font-bold px-1.5 rounded-full">
                        {dm.unread_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Premium Auto-Sync Feature Card in Sipper Sidebar (Priority 7) */}
          <div className="mt-auto p-2.5 border-t border-white/10 bg-[#0A0D12] space-y-2.5">
            <div className="p-2.5 rounded-lg bg-[#141923] border border-amber-500/25 space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                  <Crown size={11} /> Auto-Sync
                </span>
                {autoSyncEnabled && (
                  <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/15 px-1.5 py-0.5 rounded">
                    ON
                  </span>
                )}
              </div>
              <p className="text-[10px] text-zinc-400 leading-snug">
                Automatically add board members to their associated Sipper channel. No need to invite members manually.
              </p>
              <button
                type="button"
                disabled={togglingAutoSync}
                onClick={handleToggleAutoSync}
                className="w-full py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-[#111317] font-bold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <Sparkles size={11} />
                {togglingAutoSync
                  ? "Updating..."
                  : autoSyncEnabled
                  ? "Disable Auto-Sync"
                  : isPremium
                  ? "Enable Auto-Sync"
                  : "Auto-Sync (Premium)"}
              </button>
            </div>

            {/* Workspace Team Status */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1.5">
                <span className="font-semibold flex items-center gap-1">
                  <Users size={12} />
                  Team
                </span>
                <span className="text-[10px] text-emerald-400 font-medium">
                  {onlineUsers.size} online
                </span>
              </div>
              <div className="flex -space-x-1.5 overflow-hidden">
                {workspaceMembers.slice(0, 6).map((m) => {
                  const isOnline = onlineUsers.has(m.id);
                  return (
                    <div
                      key={m.id}
                      className="relative cursor-pointer"
                      title={`${m.name} (${isOnline ? "Online" : "Offline"}) — Right-click for options`}
                      onClick={() => m.id !== user.id && handleStartDM(m.id)}
                      onContextMenu={(e) => openMemberContextMenu(e, m)}
                    >
                      {m.avatar_url ? (
                        <img
                          src={m.avatar_url}
                          alt=""
                          className="w-6 h-6 rounded-full object-cover ring-2 ring-[#0D1016]"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-white/15 ring-2 ring-[#0D1016] flex items-center justify-center text-[9px] font-bold text-zinc-100 uppercase">
                          {m.name?.[0]}
                        </div>
                      )}
                      <span
                        className={`absolute bottom-0 right-0 w-1.5 h-1.5 rounded-full ring-1 ring-[#0D1016] ${
                          isOnline ? "bg-emerald-400" : "bg-zinc-600"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Center Chat Area OR Empty State Screen */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#090B0E]">
          {isEmptyState ? (
            <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
              <div className="max-w-lg w-full bg-[#11141B] border border-white/10 rounded-2xl p-6 shadow-xl text-center space-y-5">
                <div className="flex justify-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#181C26] border border-white/10 flex items-center justify-center shadow-xs">
                    <SipperLogo size={36} />
                  </div>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Welcome to Sipper
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    You have no chats or groups yet. Search registered Pulse AI users by name or email to start a private conversation, add a member, or create a group.
                  </p>
                </div>

                <div className="text-left bg-[#0D1016] border border-white/10 rounded-xl p-3.5">
                  <label className="block text-xs font-semibold text-zinc-200 mb-2">
                    Find & message any Pulse AI user
                  </label>
                  <UserSearchList
                    currentUserId={user?.id}
                    workspaceMembers={workspaceMembers}
                    actionLabel="Message"
                    onAction={(u) => handleStartDM(u.id)}
                    autoFocus={false}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddMemberModal(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F5CB5C] text-[#111317] text-xs font-bold hover:brightness-105 cursor-pointer"
                  >
                    <UserPlus size={14} />
                    Add Member
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateGroup(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/15 text-zinc-200 hover:bg-white/5 text-xs font-semibold cursor-pointer"
                  >
                    <Plus size={14} />
                    Create Group
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Channel Top Header */}
              {activeChannel ? (
                <div className="h-12 border-b border-white/10 px-4 flex items-center justify-between gap-2 shrink-0 bg-[#0E1218]">
                  <div className="flex items-center gap-2 min-w-0">
                    {activeChannel.type === "direct" ? (
                      <div
                        className="relative cursor-pointer"
                        onContextMenu={(e) =>
                          openMemberContextMenu(e, {
                            id: activeChannel.otherUserId,
                            name: activeChannel.displayName,
                            email: activeChannel.otherUserEmail,
                          })
                        }
                      >
                        <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-xs font-bold text-white uppercase">
                          {(activeChannel.displayName || activeChannel.name || "U")[0]}
                        </div>
                        <span
                          className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ring-1 ring-[#0E1218] ${
                            activeChannel.otherUserId &&
                            onlineUsers.has(activeChannel.otherUserId)
                              ? "bg-emerald-400"
                              : "bg-zinc-600"
                          }`}
                        />
                      </div>
                    ) : activeChannel.type === "private" ? (
                      <Lock size={16} className="text-zinc-400 shrink-0" />
                    ) : activeChannel.type === "group" ? (
                      <Users size={16} className="text-zinc-400 shrink-0" />
                    ) : (
                      <Hash size={16} className="text-zinc-400 shrink-0" />
                    )}

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate flex items-center gap-2">
                        <span
                          className="truncate"
                          onContextMenu={(e) => {
                            if (activeChannel.type === "direct") {
                              openMemberContextMenu(e, {
                                id: activeChannel.otherUserId,
                                name: activeChannel.displayName,
                                email: activeChannel.otherUserEmail,
                              });
                            }
                          }}
                        >
                          {activeChannel.displayName || activeChannel.name}
                        </span>
                        {activeChannel.board_id && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-[#F5CB5C]/15 text-[#F5CB5C] px-1.5 py-0.5 rounded shrink-0">
                            <Sparkles size={10} /> Board
                          </span>
                        )}
                        {activeChannel.topic && (
                          <span className="text-xs font-normal text-zinc-400 truncate max-w-xs hidden lg:inline">
                            — {activeChannel.topic}
                          </span>
                        )}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {canInviteToActive && (
                      <button
                        type="button"
                        onClick={() => setShowInviteModal(true)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-[#F5CB5C] text-[#111317] hover:brightness-105 transition-colors cursor-pointer"
                        title="Invite Pulse AI users to this group"
                      >
                        <UserPlus size={13} />
                        <span className="hidden sm:inline">Invite Members</span>
                      </button>
                    )}

                    {activeChannel.type !== "direct" && (
                      <button
                        type="button"
                        onClick={handleToggleMembersPanel}
                        className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                          showMembersPanel
                            ? "bg-[#F5CB5C] text-[#111317] font-bold border-[#F5CB5C]"
                            : "bg-white/5 hover:bg-white/10 text-zinc-200 border-white/10"
                        }`}
                        title="View channel members (right-click a member for options)"
                      >
                        <Users size={13} />
                        <span>{activeMembers.length}</span>
                      </button>
                    )}

                    {activeChannel.type === "direct" && activeChannel.otherUserId && (
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleBlock({
                            id: activeChannel.otherUserId,
                            name: activeChannel.displayName,
                          })
                        }
                        className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                          activeChannel.is_blocked_by_me
                            ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                            : "bg-white/5 hover:bg-white/10 text-zinc-300 border-white/10"
                        }`}
                      >
                        <Ban size={13} />
                        <span className="hidden sm:inline">
                          {activeChannel.is_blocked_by_me ? "Unblock" : "Block"}
                        </span>
                      </button>
                    )}

                    <button
                      onClick={() => setShowShareTaskModal(true)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 transition-colors cursor-pointer"
                      title="Share Pulse Task in conversation"
                    >
                      <CheckSquare size={13} className="text-[#F5CB5C]" />
                      <span className="hidden md:inline">Share Task</span>
                    </button>

                    <button
                      onClick={handleTogglePinnedPanel}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        showPinned
                          ? "bg-[#F5CB5C] text-[#111317] font-bold"
                          : "text-zinc-400 hover:text-white hover:bg-white/10"
                      }`}
                      title="View Pinned Messages"
                    >
                      <Pin size={15} />
                    </button>

                    {activeChannel.type !== "direct" && (
                      <button
                        type="button"
                        onClick={() => setLeaveConfirmChannel(activeChannel)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors cursor-pointer"
                        title="Leave this group (keeps you signed in to Pulse AI)"
                      >
                        <DoorOpen size={13} />
                        <span className="hidden sm:inline">Leave Group</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-12 border-b border-white/10 px-4 flex items-center">
                  <span className="text-xs text-zinc-400">
                    Select a group or conversation to begin chatting
                  </span>
                </div>
              )}

              {/* Just-created Group Banner */}
              {activeChannel &&
                justCreatedGroupId === activeChannel.id &&
                canInviteToActive && (
                  <div className="bg-[#F5CB5C]/10 border-b border-[#F5CB5C]/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-zinc-200">
                      <strong>#{activeChannel.name}</strong> is ready! Invite registered Pulse AI users — they join once they accept.
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowInviteModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#F5CB5C] text-[#111317] text-xs font-bold cursor-pointer"
                      >
                        <UserPlus size={13} />
                        Invite Members
                      </button>
                      <button
                        onClick={() => setJustCreatedGroupId(null)}
                        className="text-zinc-400 hover:text-white"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                )}

              {/* Messages Scroll Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading ? (
                  <div className="h-full flex items-center justify-center text-xs text-zinc-400">
                    Loading conversation...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-400">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-zinc-400 mb-3">
                      <MessageSquare size={24} />
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1">
                      Welcome to{" "}
                      {activeChannel?.type === "direct"
                        ? activeChannel?.displayName
                        : `#${activeChannel?.displayName || activeChannel?.name || "Sipper"}`}
                      !
                    </h4>
                    <p className="text-xs max-w-sm text-zinc-400">
                      This is the start of your conversation. Send a message, share a task, or attach files in real time.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isAuthor = msg.user_id === user.id;
                    const isEditing = editingMessageId === msg.id;
                    const senderBlocked = isUserBlockedByMe(msg.user_id);

                    return (
                      <div
                        key={msg.id}
                        className={`group relative flex gap-3 p-2 -mx-2 rounded-lg hover:bg-white/[0.03] transition-colors ${
                          msg.is_pinned ? "bg-[#F5CB5C]/5 border-l-2 border-[#F5CB5C]" : ""
                        } ${senderBlocked ? "opacity-55" : ""}`}
                      >
                        <div
                          className="relative shrink-0 cursor-pointer"
                          onContextMenu={(e) =>
                            openMemberContextMenu(e, {
                              id: msg.user_id,
                              name: msg.user_name,
                              email: msg.user_email,
                            })
                          }
                        >
                          {msg.user_avatar ? (
                            <img
                              src={msg.user_avatar}
                              alt=""
                              className="w-9 h-9 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white uppercase">
                              {msg.user_name?.[0] || "U"}
                            </div>
                          )}
                          <span
                            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[#090B0E] ${
                              onlineUsers.has(msg.user_id)
                                ? "bg-emerald-400"
                                : "bg-zinc-600"
                            }`}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              onContextMenu={(e) =>
                                openMemberContextMenu(e, {
                                  id: msg.user_id,
                                  name: msg.user_name,
                                  email: msg.user_email,
                                })
                              }
                              className="font-bold text-xs text-white hover:underline cursor-pointer"
                              title={
                                !isAuthor
                                  ? "Right-click for Message, Block, or Add with Me"
                                  : undefined
                              }
                            >
                              {msg.user_name}
                            </span>
                            {senderBlocked && (
                              <span className="text-[10px] text-rose-400 font-semibold">
                                (Blocked)
                              </span>
                            )}
                            <span className="text-[10px] text-zinc-500">
                              {new Date(msg.created_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {msg.updated_at && (
                              <span className="text-[10px] text-zinc-500 italic">
                                (edited)
                              </span>
                            )}
                            {msg.is_pinned && (
                              <span className="flex items-center gap-1 text-[10px] text-[#F5CB5C] font-semibold ml-2">
                                <Pin size={10} /> Pinned
                              </span>
                            )}
                          </div>

                          {isEditing ? (
                            <div className="mt-1 space-y-2">
                              <textarea
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                className="w-full bg-[#11141B] border border-white/15 rounded-lg p-2 text-xs text-zinc-100 focus:outline-hidden focus:border-[#F5CB5C]"
                                rows={3}
                              />
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleSaveEdit(msg.id)}
                                  className="px-2.5 py-1 bg-[#F5CB5C] text-[#111317] font-bold text-xs rounded-md"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setEditingMessageId(null)}
                                  className="px-2.5 py-1 bg-white/10 text-zinc-200 text-xs rounded-md"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-xs text-zinc-200 whitespace-pre-wrap leading-relaxed break-words">
                              {senderBlocked ? (
                                <span className="italic text-zinc-500">
                                  Message from blocked user
                                </span>
                              ) : (
                                renderMessageContent(msg.content)
                              )}
                            </div>
                          )}

                          {!senderBlocked && msg.file_url && (
                            <div className="mt-2 max-w-md">
                              {(() => {
                                const fileHref = msg.file_url.startsWith("http")
                                  ? msg.file_url
                                  : `${BACKEND_ORIGIN}${msg.file_url}`;
                                return msg.file_type?.startsWith("image/") ? (
                                <a
                                  href={fileHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block rounded-lg overflow-hidden border border-white/10"
                                >
                                  <img
                                    src={fileHref}
                                    alt={msg.file_name}
                                    className="max-h-60 max-w-full object-contain bg-black/40"
                                  />
                                </a>
                              ) : (
                                <a
                                  href={fileHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-3 p-2.5 rounded-lg border border-white/10 bg-[#141922] hover:bg-[#19202C] transition-colors"
                                >
                                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-zinc-300">
                                    <FileText size={18} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-zinc-100 truncate">
                                      {msg.file_name}
                                    </p>
                                    <p className="text-[10px] text-zinc-400">
                                      {(Number(msg.file_size) / 1024).toFixed(1)} KB
                                    </p>
                                  </div>
                                  <Download size={14} className="text-zinc-400" />
                                </a>
                              );
                              })()}
                            </div>
                          )}

                          {!senderBlocked && msg.task_card_title && (
                            <div className="mt-2.5 p-3 rounded-lg border border-white/10 bg-[#141922] max-w-md flex items-start gap-2.5">
                              <div className="w-7 h-7 rounded-md bg-[#F5CB5C]/15 text-[#F5CB5C] flex items-center justify-center shrink-0 mt-0.5">
                                <CheckSquare size={16} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                                    {msg.task_board_name} • {msg.task_list_name}
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-white mt-0.5">
                                  {msg.task_card_title}
                                </p>
                              </div>
                            </div>
                          )}

                          {msg.reactions && msg.reactions.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {msg.reactions.map((r, i) => {
                                const hasReacted = r.users.some((u) => u.id === user.id);
                                return (
                                  <button
                                    key={i}
                                    onClick={() => handleReaction(msg.id, r.emoji)}
                                    className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors ${
                                      hasReacted
                                        ? "bg-[#F5CB5C]/20 border-[#F5CB5C]/50 text-[#F5CB5C] font-bold"
                                        : "bg-[#151A22] border-white/10 text-zinc-300 hover:bg-white/10"
                                    }`}
                                    title={r.users.map((u) => u.name).join(", ")}
                                  >
                                    <span>{r.emoji}</span>
                                    <span className="text-[10px] font-medium">
                                      {r.count}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {Number(msg.reply_count) > 0 && (
                            <button
                              onClick={() => handleOpenThread(msg)}
                              className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-[#F5CB5C] hover:underline"
                            >
                              <MessageSquare size={13} />
                              <span>
                                {msg.reply_count}{" "}
                                {msg.reply_count === 1 ? "reply" : "replies"}
                              </span>
                              <span className="text-[10px] text-zinc-400 font-normal">
                                View thread
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Hover Action Bar */}
                        <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#151A22] border border-white/10 shadow-md rounded-lg flex items-center p-0.5">
                          <button
                            onClick={() =>
                              setEmojiPickerMessageId(
                                emojiPickerMessageId === msg.id ? null : msg.id
                              )
                            }
                            className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white transition-colors"
                            title="Add reaction"
                          >
                            <Smile size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenThread(msg)}
                            className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white transition-colors"
                            title="Reply in thread"
                          >
                            <MessageSquare size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenTaskModal(msg)}
                            className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white transition-colors"
                            title="Convert to Pulse Task"
                          >
                            <CheckSquare size={14} />
                          </button>
                          <button
                            onClick={() => handleTogglePin(msg.id)}
                            className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white transition-colors"
                            title={msg.is_pinned ? "Unpin message" : "Pin message"}
                          >
                            <Pin
                              size={14}
                              className={msg.is_pinned ? "text-[#F5CB5C]" : ""}
                            />
                          </button>
                          {isAuthor && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingMessageId(msg.id);
                                  setEditContent(msg.content);
                                }}
                                className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-white transition-colors"
                                title="Edit message"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteMessage(msg.id)}
                                className="p-1.5 hover:bg-white/10 rounded text-zinc-400 hover:text-rose-400 transition-colors"
                                title="Delete message"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>

                        {emojiPickerMessageId === msg.id && (
                          <div className="absolute right-2 top-10 z-20 bg-[#151A22] border border-white/15 rounded-lg shadow-xl p-2 flex gap-1.5 animate-fade-in">
                            {EMOJI_LIST.map((em) => (
                              <button
                                key={em}
                                onClick={() => handleReaction(msg.id, em)}
                                className="text-base p-1 hover:bg-white/10 rounded transition-transform hover:scale-120"
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {typingUsers.size > 0 && (
                <div className="px-4 py-1 text-[11px] text-zinc-400 italic animate-pulse">
                  {Array.from(typingUsers.values()).join(", ")} is typing...
                </div>
              )}

              {/* Input Box Area OR Blocked Banner */}
              {activeChannel && activeChannel.is_blocked ? (
                <div className="p-4 border-t border-white/10 bg-rose-500/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-rose-400 font-medium">
                    <ShieldAlert size={16} />
                    <span>
                      {activeChannel.is_blocked_by_me
                        ? `You blocked ${activeChannel.displayName}. Unblock them to resume messaging.`
                        : `You cannot send messages to ${activeChannel.displayName}.`}
                    </span>
                  </div>
                  {activeChannel.is_blocked_by_me && (
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleBlock({
                          id: activeChannel.otherUserId,
                          name: activeChannel.displayName,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-white/15 text-xs font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer"
                    >
                      Unblock
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3 border-t border-white/10 bg-[#0D1016] relative">
                  {sendError && (
                    <p className="text-xs text-rose-400 mb-2">{sendError}</p>
                  )}

                  {showMentionList && (
                    <div className="absolute bottom-full left-4 mb-2 w-60 bg-[#151A22] border border-white/15 rounded-lg shadow-xl p-1.5 z-20 max-h-48 overflow-y-auto">
                      <div className="text-[10px] uppercase font-bold text-zinc-400 px-2 py-1">
                        Mention Member
                      </div>
                      {(activeMembers.length ? activeMembers : workspaceMembers)
                        .filter((m) =>
                          m.name?.toLowerCase().includes(mentionFilter)
                        )
                        .map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => handleSelectMention(m.name)}
                            className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/10 text-xs text-zinc-100 text-left"
                          >
                            <div className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px] font-bold">
                              {m.name?.[0]}
                            </div>
                            <span className="truncate">{m.name}</span>
                          </button>
                        ))}
                    </div>
                  )}

                  {selectedFile && (
                    <div className="mb-2 flex items-center gap-2 bg-[#151A22] border border-white/10 p-1.5 px-3 rounded-md text-xs text-zinc-100 max-w-sm">
                      <Paperclip size={13} className="text-[#F5CB5C]" />
                      <span className="truncate">{selectedFile.name}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="ml-auto text-zinc-400 hover:text-white"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleSendMessage} className="flex flex-col gap-2">
                    <textarea
                      ref={textareaRef}
                      value={inputContent}
                      onChange={handleInputChange}
                      disabled={!activeChannel}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      placeholder={
                        activeChannel
                          ? `Message ${
                              activeChannel.type === "direct"
                                ? activeChannel.displayName
                                : "#" + activeChannel.name
                            } (Enter to send, Shift+Enter for newline)`
                          : "Select a channel or conversation"
                      }
                      rows={2}
                      className="w-full bg-[#151A22] border border-white/10 rounded-lg p-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 resize-none focus:outline-hidden focus:border-[#F5CB5C]"
                    />

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={(e) =>
                            setSelectedFile(e.target.files?.[0] || null)
                          }
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="p-1.5 rounded hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                          title="Attach file"
                        >
                          <Paperclip size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setShowMainEmojiPicker(!showMainEmojiPicker)
                          }
                          className="p-1.5 rounded hover:bg-white/10 text-zinc-400 hover:text-white transition-colors relative"
                          title="Add emoji"
                        >
                          <Smile size={16} />
                        </button>
                        {showMainEmojiPicker && (
                          <div className="absolute bottom-12 left-10 z-20 bg-[#151A22] border border-white/15 rounded-lg shadow-xl p-2 flex gap-1.5">
                            {EMOJI_LIST.map((em) => (
                              <button
                                key={em}
                                type="button"
                                onClick={() => {
                                  setInputContent((prev) => prev + em);
                                  setShowMainEmojiPicker(false);
                                  textareaRef.current?.focus();
                                }}
                                className="text-base p-1 hover:bg-white/10 rounded transition-transform hover:scale-120"
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowShareTaskModal(true)}
                          className="flex items-center gap-1 px-2 py-1 rounded text-xs text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
                          title="Link a Pulse task"
                        >
                          <CheckSquare size={13} className="text-[#F5CB5C]" />
                          <span>Task</span>
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={(!inputContent.trim() && !selectedFile) || !activeChannel}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F5CB5C] hover:brightness-105 disabled:opacity-50 text-[#111317] font-bold text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Send</span>
                        <Send size={13} />
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Drawer: Channel Members */}
        {showMembersPanel && activeChannel && (
          <div className="w-68 bg-[#0D1016] border-l border-white/10 flex flex-col shrink-0">
            <div className="h-12 border-b border-white/10 px-4 flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Users size={14} className="text-[#F5CB5C]" />
                Members ({activeMembers.length})
              </span>
              <button
                onClick={() => setShowMembersPanel(false)}
                className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-3 py-2 bg-[#090B0E] border-b border-white/10 text-[11px] text-zinc-400">
              Right-click any member's name for <b className="text-zinc-200">Message</b>, <b className="text-zinc-200">Block</b>, or <b className="text-zinc-200">Add with Me</b>.
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {activeMembers.map((m) => {
                const isSelf = m.id === user?.id;
                const isOnline = onlineUsers.has(m.id);
                return (
                  <div
                    key={m.id}
                    onContextMenu={(e) => openMemberContextMenu(e, m)}
                    className={`flex items-center justify-between gap-2 p-2 rounded-lg border border-white/10 bg-[#151A22] hover:bg-[#1B212C] transition-colors ${
                      !isSelf ? "cursor-context-menu" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative shrink-0">
                        {m.avatar_url ? (
                          <img
                            src={m.avatar_url}
                            alt=""
                            className="w-7 h-7 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-xs font-bold text-white uppercase">
                            {m.name?.[0] || "U"}
                          </div>
                        )}
                        <span
                          className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ring-1 ring-[#151A22] ${
                            isOnline ? "bg-emerald-400" : "bg-zinc-600"
                          }`}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white truncate">
                            {m.name} {isSelf ? "(You)" : ""}
                          </span>
                          {m.is_admin && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 inline-flex items-center gap-0.5">
                              <Crown size={9} /> Admin
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-400 truncate">
                          {m.email}
                        </p>
                      </div>
                    </div>

                    {m.is_blocked_by_me && (
                      <Ban size={12} className="text-rose-400 shrink-0" title="Blocked" />
                    )}
                  </div>
                );
              })}
            </div>

            {canInviteToActive && (
              <div className="p-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(true)}
                  className="w-full py-2 rounded-lg bg-[#F5CB5C] text-[#111317] font-bold text-xs flex items-center justify-center gap-1.5 hover:brightness-105 cursor-pointer"
                >
                  <UserPlus size={14} />
                  Invite Members
                </button>
              </div>
            )}
          </div>
        )}

        {/* Right Thread Panel */}
        {activeThreadMessage && (
          <div className="w-76 bg-[#0D1016] border-l border-white/10 flex flex-col shrink-0">
            <div className="h-12 border-b border-white/10 px-4 flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <MessageSquare size={14} className="text-[#F5CB5C]" />
                Thread
              </span>
              <button
                onClick={() => setActiveThreadMessage(null)}
                className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-3 border-b border-white/10 bg-[#090B0E]">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded bg-white/15 flex items-center justify-center text-[10px] font-bold text-white">
                  {activeThreadMessage.user_name?.[0]}
                </div>
                <span className="text-xs font-bold text-white">
                  {activeThreadMessage.user_name}
                </span>
                <span className="text-[10px] text-zinc-500">
                  {new Date(activeThreadMessage.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="text-xs text-zinc-200 whitespace-pre-wrap">
                {activeThreadMessage.content}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {threadMessages.map((reply) => (
                <div key={reply.id} className="flex gap-2.5">
                  <div className="w-6 h-6 rounded bg-white/15 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                    {reply.user_name?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-xs font-bold text-white">
                        {reply.user_name}
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        {new Date(reply.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-200 whitespace-pre-wrap break-words">
                      {renderMessageContent(reply.content)}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={threadEndRef} />
            </div>

            <form onSubmit={handleSendThreadReply} className="p-3 border-t border-white/10">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={threadInput}
                  onChange={(e) => setThreadInput(e.target.value)}
                  placeholder="Reply to thread..."
                  className="flex-1 bg-[#151A22] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-hidden focus:border-[#F5CB5C]"
                />
                <button
                  type="submit"
                  disabled={!threadInput.trim()}
                  className="px-2.5 py-1.5 bg-[#F5CB5C] disabled:opacity-50 text-[#111317] font-bold text-xs rounded-lg"
                >
                  Reply
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Right Pinned Messages Panel */}
        {showPinned && (
          <div className="w-76 bg-[#0D1016] border-l border-white/10 flex flex-col shrink-0">
            <div className="h-12 border-b border-white/10 px-4 flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Pin size={14} className="text-[#F5CB5C]" />
                Pinned ({pinnedMessages.length})
              </span>
              <button
                onClick={() => setShowPinned(false)}
                className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {pinnedMessages.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-6">
                  No pinned messages in this channel yet.
                </p>
              ) : (
                pinnedMessages.map((pm) => (
                  <div
                    key={pm.id}
                    className="p-2.5 rounded-lg border border-white/10 bg-[#151A22]"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">
                        {pm.user_name}
                      </span>
                      <button
                        onClick={() => handleTogglePin(pm.id)}
                        className="text-[10px] text-zinc-400 hover:text-[#F5CB5C] flex items-center gap-1"
                      >
                        <Pin size={10} /> Unpin
                      </button>
                    </div>
                    <p className="text-xs text-zinc-300 whitespace-pre-wrap">
                      {pm.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Search Results Drawer */}
        {isSearching && (
          <div className="w-76 bg-[#0D1016] border-l border-white/10 flex flex-col shrink-0">
            <div className="h-12 border-b border-white/10 px-4 flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Search size={14} className="text-[#F5CB5C]" />
                Results ({searchResults.length})
              </span>
              <button
                onClick={() => setIsSearching(false)}
                className="p-1 rounded hover:bg-white/10 text-zinc-400 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {searchResults.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-6">
                  No matching messages found for "{searchQuery}".
                </p>
              ) : (
                searchResults.map((sr) => (
                  <div
                    key={sr.id}
                    onClick={() => {
                      setActiveChannelId(sr.channel_id);
                      setIsSearching(false);
                    }}
                    className="p-2.5 rounded-lg border border-white/10 bg-[#151A22] hover:bg-[#1B212C] cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">
                        {sr.user_name}
                      </span>
                      <span className="text-[10px] text-[#F5CB5C] font-semibold">
                        #{sr.channel_name}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 line-clamp-2">
                      {sr.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <div
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-70 w-48 bg-[#151A22] border border-white/15 rounded-xl shadow-2xl p-1.5 animate-fade-in text-zinc-100"
        >
          <div className="px-2.5 py-1.5 border-b border-white/10 mb-1">
            <div className="text-xs font-bold text-white truncate">
              {contextMenu.targetUser.name}
            </div>
            {contextMenu.targetUser.email && (
              <div className="text-[10px] text-zinc-400 truncate">
                {contextMenu.targetUser.email}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              const target = contextMenu.targetUser;
              setContextMenu(null);
              handleStartDM(target.id);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-200 hover:bg-white/10 transition-colors text-left cursor-pointer"
          >
            <MessageSquare size={14} className="text-[#F5CB5C]" />
            <span>Message</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const target = contextMenu.targetUser;
              setContextMenu(null);
              handleToggleBlock(target);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/15 transition-colors text-left cursor-pointer"
          >
            <Ban size={14} />
            <span>
              {isUserBlockedByMe(contextMenu.targetUser.id) ? "Unblock" : "Block"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              const target = contextMenu.targetUser;
              setContextMenu(null);
              setAddWithMeUser(target);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-200 hover:bg-white/10 transition-colors text-left cursor-pointer"
          >
            <UserPlus size={14} className="text-[#F5CB5C]" />
            <span>Add with Me</span>
          </button>
        </div>
      )}

      {/* Modal: Add Member / Search Registered Users for DM */}
      {showAddMemberModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#11141B] border border-white/10 rounded-xl w-full max-w-md p-5 shadow-2xl animate-fade-in text-zinc-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <UserPlus size={16} className="text-[#F5CB5C]" />
                <h3 className="text-sm font-bold text-white">
                  Add Member / Start Conversation
                </h3>
              </div>
              <button
                onClick={() => setShowAddMemberModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-zinc-400 mb-3">
              Search registered Pulse AI users by name or email to start a 1-on-1 direct message.
            </p>
            <UserSearchList
              currentUserId={user?.id}
              workspaceMembers={workspaceMembers}
              actionLabel="Message"
              onAction={(u) => handleStartDM(u.id)}
            />
          </div>
        </div>
      )}

      <CreateGroupModal
        open={showCreateGroup}
        onClose={() => setShowCreateGroup(false)}
        onCreateGroup={handleCreateManualGroup}
        onCreateBoardChannel={handleCreateBoardChannel}
        boards={boards}
      />

      <InviteMembersModal
        open={showInviteModal}
        channel={activeChannel}
        currentUserId={user?.id}
        workspaceMembers={workspaceMembers}
        onClose={() => setShowInviteModal(false)}
      />

      <AddWithMeModal
        targetUser={addWithMeUser}
        channels={channels}
        currentUserId={user?.id}
        workspaceId={workspace?.id}
        onClose={() => setAddWithMeUser(null)}
        onSuccess={(msg) => {
          showFeedback(msg);
          loadChannels(activeChannelId);
        }}
      />

      <LeaveGroupModal
        channel={leaveConfirmChannel}
        onClose={() => setLeaveConfirmChannel(null)}
        onConfirm={handleConfirmLeaveGroup}
        leaving={leavingGroup}
      />

      {/* Modal: Convert Message to Pulse Task */}
      {taskModalMessage && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#11141B] border border-white/10 rounded-xl w-full max-w-md p-5 shadow-2xl animate-fade-in text-zinc-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CheckSquare size={16} className="text-[#F5CB5C]" />
                Convert to Pulse Task
              </div>
              <button
                onClick={() => setTaskModalMessage(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleConvertMessageToTask} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Card Title
                </label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full bg-[#090B0E] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-100 focus:outline-hidden focus:border-[#F5CB5C]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Target Board
                </label>
                <select
                  value={taskBoardId}
                  onChange={(e) => {
                    setTaskBoardId(e.target.value);
                    loadBoardLists(e.target.value);
                  }}
                  className="w-full bg-[#090B0E] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-100 focus:outline-hidden focus:border-[#F5CB5C]"
                >
                  {boards.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Target List
                </label>
                <select
                  value={taskListId}
                  onChange={(e) => setTaskListId(e.target.value)}
                  className="w-full bg-[#090B0E] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-100 focus:outline-hidden focus:border-[#F5CB5C]"
                >
                  {taskLists.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTaskModalMessage(null)}
                  className="px-3 py-1.5 rounded-lg border border-white/10 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!taskListId || !taskTitle.trim()}
                  className="px-3.5 py-1.5 rounded-lg bg-[#F5CB5C] text-[#111317] font-bold text-xs hover:brightness-105 disabled:opacity-50 cursor-pointer"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Share Task */}
      {showShareTaskModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-[#11141B] border border-white/10 rounded-xl w-full max-w-md p-5 shadow-2xl animate-fade-in text-zinc-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <CheckSquare size={16} className="text-[#F5CB5C]" />
                Share Task to #{activeChannel?.displayName || activeChannel?.name}
              </div>
              <button
                onClick={() => setShowShareTaskModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-zinc-400">
                Select a board to share tasks into this conversation:
              </p>
              <select
                value={taskBoardId}
                onChange={(e) => {
                  setTaskBoardId(e.target.value);
                  loadBoardLists(e.target.value);
                }}
                className="w-full bg-[#090B0E] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-100 focus:outline-hidden focus:border-[#F5CB5C]"
              >
                <option value="">Choose a board...</option>
                {boards.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>

              <div className="max-h-56 overflow-y-auto space-y-2 pt-1">
                {taskLists.map((l) => (
                  <div key={l.id} className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      {l.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleShareTask(l.id, `Shared list: ${l.name}`)}
                      className="w-full flex items-center justify-between p-2 rounded-lg bg-[#090B0E] hover:bg-[#19202C] border border-white/10 text-xs text-zinc-100 text-left cursor-pointer"
                    >
                      <span className="font-medium">{l.name} list</span>
                      <span className="text-[#F5CB5C] text-[11px] font-semibold">
                        Share
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
