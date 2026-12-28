const RAW_API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "/api" : "https://pulseai-2-wny0.onrender.com/api")
).replace(/\/$/, "");

export const BASE_URL = RAW_API_URL.endsWith("/api")
  ? RAW_API_URL
  : `${RAW_API_URL}/api`;

export const BACKEND_ORIGIN = BASE_URL.replace(/\/api$/, "");

const TOKEN_KEY = "pulse_token";
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = tokenStorage.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new Error(
      `Cannot reach the backend server (${BACKEND_ORIGIN || "API"}). Please check your connection or make sure the server is running.`,
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fallbackMsg =
      res.status >= 502 || (res.status === 500 && !data.error)
        ? "Backend server is unreachable or returned an empty error. Please try again in a moment."
        : `Request failed (${res.status})`;
    const err = new Error(data.error || fallbackMsg);
    err.status = res.status;
    err.code = data.code;
    err.feature = data.feature;
    err.limit = data.limit;
    throw err;
  }
  return data;
}

export const api = {
  // --- Auth ---
  getAuthConfig: () => request("/auth/config", { auth: false }),
  signup: (name, email, password, dob) =>
    request("/auth/signup", {
      method: "POST",
      body: dob ? { name, email, password, dob } : { name, email, password },
      auth: false,
    }),
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),
  googleAuth: (payload) =>
    request("/auth/google", {
      method: "POST",
      body: payload,
      auth: false,
    }),
  getMe: () => request("/auth/me"),
  updatePreferences: (payload) =>
    request("/auth/preferences", { method: "PATCH", body: payload }),
  changePassword: (payload) =>
    request("/auth/change-password", { method: "POST", body: payload }),

  // --- Boards ---
  getBoardsForUser: (userId) => request(`/boards/user/${userId}`),
  getWeeklySummary: (userId) =>
    request(`/boards/user/${userId}/weekly-summary`),
  createBoard: (payload) =>
    request("/boards", { method: "POST", body: payload }),
  getBoardFull: (boardId) => request(`/boards/${boardId}/full`),
  deleteBoard: (boardId) => request(`/boards/${boardId}`, { method: "DELETE" }),

  // --- Lists ---
  createList: (payload) => request("/lists", { method: "POST", body: payload }),
  getLists: (boardId) =>
    request(`/boards/${boardId}/full`).then((b) => b.lists || []),
  renameList: (listId, name) =>
    request(`/lists/${listId}/rename`, { method: "PATCH", body: { name } }),
  deleteList: (listId) => request(`/lists/${listId}`, { method: "DELETE" }),

  // --- Cards ---
  createCard: (payload) => request("/cards", { method: "POST", body: payload }),
  moveCardApi: (cardId, payload) =>
    request(`/cards/${cardId}/move`, { method: "PATCH", body: payload }),
  deleteCard: (cardId) => request(`/cards/${cardId}`, { method: "DELETE" }),
  updateCardTime: (cardId, minutes) =>
    request(`/cards/${cardId}/time`, { method: "PATCH", body: { minutes } }),

  // --- Invites ---
  getInvites: (workspaceId) => request(`/invites/workspace/${workspaceId}`),
  createInvite: (payload) =>
    request("/invites", { method: "POST", body: payload }),

  // --- Checklist ---
  addChecklistItem: (payload) =>
    request("/checklist", { method: "POST", body: payload }),
  toggleChecklistItem: (itemId, isDone) =>
    request(`/checklist/${itemId}/toggle`, {
      method: "PATCH",
      body: { is_done: isDone },
    }),
  deleteChecklistItem: (itemId) =>
    request(`/checklist/${itemId}`, { method: "DELETE" }),

  // --- Comments ---
  getComments: (cardId) => request(`/comments/card/${cardId}`),
  addComment: (payload) =>
    request("/comments", { method: "POST", body: payload }),
  deleteComment: (commentId) =>
    request(`/comments/${commentId}`, { method: "DELETE" }),

  // --- Labels ---
  getLabels: (cardId) => request(`/labels/card/${cardId}`),
  addLabel: (payload) => request("/labels", { method: "POST", body: payload }),
  deleteLabel: (labelId) => request(`/labels/${labelId}`, { method: "DELETE" }),

  // --- Assignees ---
  getAssignees: (cardId) => request(`/assignees/card/${cardId}`),
  addAssignee: (payload) =>
    request("/assignees", { method: "POST", body: payload }),
  removeAssignee: (cardId, userId) =>
    request(`/assignees/${cardId}/${userId}`, { method: "DELETE" }),

  // --- Workspace members ---
  getWorkspaceMembers: (workspaceId) =>
    request(`/workspaces/${workspaceId}/members`),
  addWorkspaceMember: (payload) =>
    request("/workspaces/members", { method: "POST", body: payload }),
  // --- User search ---
  searchUserByEmail: (email) =>
    request(`/users/search?email=${encodeURIComponent(email)}`),
  searchAllUsers: (q) =>
    request(`/users/search-all?q=${encodeURIComponent(q)}`),

  updateCardDetails: (cardId, payload) =>
    request(`/cards/${cardId}`, { method: "PATCH", body: payload }),

  // --- Notifications ---
  getNotifications: () => request("/notifications"),
  markNotificationRead: (id) =>
    request(`/notifications/${id}/read`, { method: "PATCH" }),
  markAllNotificationsRead: () =>
    request("/notifications/read-all", { method: "PATCH" }),

  // --- Invite request/response flow ---
  sendInvite: (payload) =>
    request("/invites", { method: "POST", body: payload }),
  acceptInvite: (inviteId) =>
    request(`/invites/${inviteId}/accept`, { method: "POST" }),
  rejectInvite: (inviteId) =>
    request(`/invites/${inviteId}/reject`, { method: "POST" }),

  toggleCardComplete: (cardId, isCompleted) =>
    request(`/cards/${cardId}/complete`, {
      method: "PATCH",
      body: { is_completed: isCompleted },
    }),
  // --- Onboarding ---
  completeOnboarding: (payload) =>
    request("/auth/onboarding", { method: "PATCH", body: payload }),
  updateProfile: (payload) =>
    request("/auth/profile", { method: "PATCH", body: payload }),
  // --- Guided tour ---
  markTourSeen: (tour) =>
    request("/auth/tour", { method: "PATCH", body: { tour } }),
  resetTours: () => request("/auth/tour", { method: "DELETE" }),

  createBoardFull: (payload) =>
    request("/boards/full", { method: "POST", body: payload }),

  updateBoard: (boardId, name) =>
    request(`/boards/${boardId}`, { method: "PATCH", body: { name } }),

  // --- AI ---
  aiSubtasks: (payload) =>
    request("/ai/subtasks", { method: "POST", body: payload }),
  aiSummarizeComments: (payload) =>
    request("/ai/summarize-comments", { method: "POST", body: payload }),

  aiBoard: (payload) => request("/ai/board", { method: "POST", body: payload }),

  aiPlanBoardUpdate: (payload) =>
    request("/ai/plan-board-update", { method: "POST", body: payload }),
  aiApplyBoardUpdate: (payload) =>
    request("/ai/apply-board-update", { method: "POST", body: payload }),
  aiWeeklyReport: (payload) =>
    request("/ai/weekly-report", { method: "POST", body: payload }),

  // --- AI Suggestions & Recommendations (Free for all) ---
  aiSuggest: (payload) =>
    request("/ai/suggest", { method: "POST", body: payload }),
  aiPreviewTaskList: (payload) =>
    request("/ai/preview-task-list", { method: "POST", body: payload }),

  // --- Subscription Plan ---
  getPlan: () => request("/plan"),
  activatePlan: (payload) =>
    request("/plan/activate", { method: "POST", body: payload }),
  exportBoardCsv: async (boardId, fallbackName = "board") => {
    const token = tokenStorage.get();
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/boards/${boardId}/export.csv`, {
      headers,
      credentials: "include",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const err = new Error(data.error || `Export failed (${res.status})`);
      err.status = res.status;
      err.code = data.code;
      err.feature = data.feature;
      err.limit = data.limit;
      throw err;
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fallbackName.replace(/[^a-zA-Z0-9_-]/g, "_")}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },

  // --- Sipper / Slack API ---
  getSlackChannels: (workspaceId, userId) =>
    request(`/slack/workspace/${workspaceId}/channels?userId=${userId}`),
  createSlackChannel: (body) =>
    request("/slack/channels", { method: "POST", body }),
  createBoardSlackChannel: (boardId) =>
    request("/slack/board-channel", { method: "POST", body: { boardId } }),
  toggleSlackAutoSync: (workspaceId, enabled) =>
    request("/slack/auto-sync", {
      method: "POST",
      body: { workspaceId, enabled },
    }),
  getOrCreateSlackDM: (body) => request("/slack/dm", { method: "POST", body }),
  createSlackGroup: (body) => request("/slack/group", { method: "POST", body }),
  getChannelMembers: (channelId) =>
    request(`/slack/channels/${channelId}/members`),
  inviteToSlackChannel: (channelId, inviteeUserId) =>
    request(`/slack/channels/${channelId}/invite`, {
      method: "POST",
      body: { inviteeUserId },
    }),
  getPendingSlackInvites: () => request("/slack/invites/pending"),
  acceptSlackInvite: (inviteId) =>
    request(`/slack/invites/${inviteId}/accept`, { method: "POST" }),
  rejectSlackInvite: (inviteId) =>
    request(`/slack/invites/${inviteId}/reject`, { method: "POST" }),
  leaveSlackChannel: (channelId) =>
    request(`/slack/channels/${channelId}/leave`, { method: "POST" }),
  getBlockedUsers: () => request("/slack/blocked"),
  blockSlackUser: (targetUserId) =>
    request("/slack/block", { method: "POST", body: { targetUserId } }),
  unblockSlackUser: (targetUserId) =>
    request(`/slack/block/${targetUserId}`, { method: "DELETE" }),
  getSlackMessages: (channelId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(
      `/slack/channels/${channelId}/messages${qs ? `?${qs}` : ""}`,
    );
  },
  sendSlackMessage: async (channelId, formData) => {
    const token = tokenStorage.get();
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(
      `${BASE_URL}/slack/channels/${channelId}/messages`,
      {
        method: "POST",
        headers,
        body: formData,
        credentials: "include",
      },
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Failed to send message");
    return data;
  },
  updateSlackMessage: (messageId, body) =>
    request(`/slack/messages/${messageId}`, { method: "PATCH", body }),
  deleteSlackMessage: (messageId, body) =>
    request(`/slack/messages/${messageId}`, { method: "DELETE", body }),
  toggleSlackReaction: (messageId, body) =>
    request(`/slack/messages/${messageId}/reactions`, { method: "POST", body }),
  toggleSlackPin: (messageId) =>
    request(`/slack/messages/${messageId}/pin`, { method: "POST" }),
  getSlackPins: (channelId) => request(`/slack/channels/${channelId}/pins`),
  markSlackRead: (channelId, body) =>
    request(`/slack/channels/${channelId}/read`, { method: "POST", body }),
  searchSlack: (workspaceId, q, userId) =>
    request(
      `/slack/workspace/${workspaceId}/search?q=${encodeURIComponent(q)}&userId=${userId}`,
    ),
  convertSlackToTask: (body) =>
    request("/slack/convert-to-task", { method: "POST", body }),
  shareSlackTask: (body) =>
    request("/slack/share-task", { method: "POST", body }),

  // --- Calendar Tasks ---
  getCalendarTasks: (boardId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/calendar/board/${boardId}${qs ? `?${qs}` : ""}`);
  },
  createCalendarTask: (payload) =>
    request("/calendar", { method: "POST", body: payload }),
  updateCalendarTask: (taskId, payload) =>
    request(`/calendar/${taskId}`, { method: "PATCH", body: payload }),
  deleteCalendarTask: (taskId) =>
    request(`/calendar/${taskId}`, { method: "DELETE" }),
};
