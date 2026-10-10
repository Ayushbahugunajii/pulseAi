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
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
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
};
