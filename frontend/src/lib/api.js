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

  // --- Invites ---
  getInvites: (workspaceId) => request(`/invites/workspace/${workspaceId}`),
  createInvite: (payload) =>
    request("/invites", { method: "POST", body: payload }),
};
