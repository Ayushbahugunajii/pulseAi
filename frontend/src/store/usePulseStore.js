import { create } from "zustand";
import {
  users as seedUsers,
  notifications as seedNotifications,
} from "@/lib/mockData";
import { api, tokenStorage } from "@/lib/api";

export const usePulseStore = create((set, get) => ({
  authLoading: false,
  authError: "",

  signup: async (name, email, password) => {
    set({ authLoading: true, authError: "" });
    try {
      const { token, user, workspace } = await api.signup(
        name,
        email,
        password,
      );
      tokenStorage.set(token);
      set({ user, profile: user, workspace, authLoading: false });
      return true;
    } catch (err) {
      set({ authError: err.message, authLoading: false });
      return false;
    }
  },
  login: async (email, password) => {
    set({ authLoading: true, authError: "" });
    try {
      const { token, user, workspace } = await api.login(email, password);
      tokenStorage.set(token);
      set({ user, profile: user, workspace, authLoading: false });
      return true;
    } catch (err) {
      set({ authError: err.message, authLoading: false });
      return false;
    }
  },
  authChecked: false,

  restoreSession: async () => {
    const token = tokenStorage.get();
    if (!token) {
      set({ authChecked: true });
      return;
    }
    try {
      const { user, workspace } = await api.getMe();
      set({ user, profile: user, workspace, authChecked: true });
    } catch {
      tokenStorage.clear();
      set({ user: null, workspace: null, authChecked: true });
    }
  },
  logout: () => {
    tokenStorage.clear();
    set({ user: null });
  },
  user: null,
  workspace: null,
  boards: [],
  notifications: seedNotifications,
  profile: seedUsers[0],
  activeTimer: null,

  fetchBoards: async () => {
    const { user } = get();
    if (!user) return;
    try {
      const boards = await api.getBoardsForUser(user.id);
      set({ boards: boards.map((b) => ({ ...b, lists: b.lists || [] })) });
    } catch (err) {
      console.error("Failed to fetch boards:", err.message);
    }
  },
  addBoard: async (board) => {
    try {
      const created = await api.createBoard({
        name: board.name,
        workspace_id: get().workspace.id,
        color: board.color,
      });
      set((s) => ({ boards: [...s.boards, { ...created, lists: [] }] }));
      return created;
    } catch (err) {
      console.error("Failed to create board:", err.message);
      return null;
    }
  },
  fetchBoardDetail: async (boardId) => {
    try {
      const board = await api.getBoardFull(boardId);
      set((s) => ({
        boards: s.boards.some((b) => b.id === boardId)
          ? s.boards.map((b) => (b.id === boardId ? board : b))
          : [...s.boards, board],
      }));
    } catch (err) {
      console.error("Failed to fetch board detail:", err.message);
    }
  },

  updateProfile: (profile) => set({ profile, user: profile }),
  updateBoard: (boardId, updates) =>
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId ? { ...b, ...updates } : b,
      ),
    })),
  addList: async (boardId, name) => {
    const board = get().boards.find((b) => b.id === boardId);
    const position = board ? board.lists.length : 0;
    try {
      const list = await api.createList({ boardId, name, position });
      set((s) => ({
        boards: s.boards.map((b) =>
          b.id === boardId
            ? { ...b, lists: [...b.lists, { ...list, cards: [] }] }
            : b,
        ),
      }));
    } catch (err) {
      console.error("Failed to create list:", err.message);
    }
  },
  addCard: async (boardId, listId, title) => {
    const { boards, user } = get();
    const board = boards.find((b) => b.id === boardId);
    const list = board?.lists.find((l) => l.id === listId);
    const position = list ? list.cards.length : 0;
    try {
      const card = await api.createCard({
        listId,
        title,
        description: "",
        position,
        createdBy: user?.id,
      });
      const fullCard = {
        ...card,
        assignees: [],
        labels: [],
        checklist: [],
        comments: [],
        time_logged_minutes: 0,
      };
      set((s) => ({
        boards: s.boards.map((b) =>
          b.id === boardId
            ? {
                ...b,
                lists: b.lists.map((l) =>
                  l.id === listId ? { ...l, cards: [...l.cards, fullCard] } : l,
                ),
              }
            : b,
        ),
      }));
    } catch (err) {
      console.error("Failed to create card:", err.message);
    }
  },
  updateCard: (boardId, cardId, updates) =>
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.map((c) =>
                  c.id === cardId ? { ...c, ...updates } : c,
                ),
              })),
            }
          : b,
      ),
    })),
  moveCard: (boardId, cardId, fromListId, toListId, toIndex) => {
    set((s) => ({
      boards: s.boards.map((b) => {
        if (b.id !== boardId) return b;
        let card;
        const lists = b.lists.map((l) => {
          if (l.id === fromListId) {
            card = l.cards.find((c) => c.id === cardId);
            return { ...l, cards: l.cards.filter((c) => c.id !== cardId) };
          }
          return l;
        });
        return {
          ...b,
          lists: lists.map((l) => {
            if (l.id !== toListId || !card) return l;
            const cards = [...l.cards];
            const insertAt =
              toIndex != null ? Math.min(toIndex, cards.length) : cards.length;
            cards.splice(insertAt, 0, {
              ...card,
              list_id: toListId,
              position: insertAt,
            });
            return {
              ...l,
              cards: cards.map((c, i) => ({ ...c, position: i })),
            };
          }),
        };
      }),
    }));
    api
      .moveCardApi(cardId, { newListId: toListId, newPosition: toIndex ?? 0 })
      .catch((err) => console.error("Failed to save card move:", err.message));
  },
  deleteBoard: async (boardId) => {
    const prevBoards = get().boards;
    const prevCurrent = get().currentBoard;

    set({
      boards: prevBoards.filter((b) => b.id !== boardId),
      currentBoard: prevCurrent?.id === boardId ? null : prevCurrent,
    });

    try {
      await api.deleteBoard(boardId);
    } catch (err) {
      set({ boards: prevBoards, currentBoard: prevCurrent });
      throw err;
    }
  },
  deleteList: async (boardId, listId) => {
    try {
      await api.deleteList(listId);
      set((s) => ({
        boards: s.boards.map((b) =>
          b.id === boardId
            ? { ...b, lists: b.lists.filter((l) => l.id !== listId) }
            : b,
        ),
      }));
    } catch (err) {
      console.error("Failed to delete list:", err.message);
    }
  },
  deleteCard: (boardId, cardId) =>
    set((s) => ({
      boards: s.boards.map((b) => ({
        ...b,
        lists: b.lists.map((l) => ({
          ...l,
          cards: l.cards.filter((c) => c.id !== cardId),
        })),
      })),
    })),
  addMember: (member) =>
    set((s) => ({
      workspace: { ...s.workspace, members: [...s.workspace.members, member] },
    })),
  markNotificationsRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, unread: false })),
    })),
  setTimer: (timer) => set({ activeTimer: timer }),
}));