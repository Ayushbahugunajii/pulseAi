const BASE_URL = "http://localhost:5000/api";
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

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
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
  signup: (name, email, password) =>
    request("/auth/signup", {
      method: "POST",
      body: { name, email, password },
      auth: false,
    }),
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),
  getMe: () => request("/auth/me"),

  // --- Boards ---
  getBoardsForUser: (userId) => request(`/boards/user/${userId}`),
  createBoard: (payload) =>
    request("/boards", { method: "POST", body: payload }),
  getBoardFull: (boardId) => request(`/boards/${boardId}/full`),
  deleteBoard: (boardId) => request(`/boards/${boardId}`, { method: "DELETE" }),

  // --- Lists ---
  createList: (payload) => request("/lists", { method: "POST", body: payload }),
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
};
