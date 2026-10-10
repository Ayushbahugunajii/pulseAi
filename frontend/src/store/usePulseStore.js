import { create } from "zustand";
import { users as seedUsers } from "@/lib/mockData";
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
  notifications: [],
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
  fetchBoardDetail: async (boardId) => {
    if (!boardId) return;
    try {
      const board = await api.getBoardFull(boardId);
      set((s) => ({
        boards: s.boards.some((b) => b.id === boardId)
          ? s.boards.map((b) =>
              b.id === boardId ? { ...board, lists: board.lists || [] } : b,
            )
          : [...s.boards, { ...board, lists: board.lists || [] }],
      }));
    } catch (err) {
      console.error("Failed to fetch board detail:", err.message);
    }
  },
  addBoard: async (board) => {
    try {
      const created = await api.createBoardFull({
        workspace_id: get().workspace.id,
        name: board.name,
        color: board.color,
        lists: (board.lists || []).map((l) => ({
          name: l.name,
          cards: (l.cards || []).map((c) => ({
            title: c.title,
            description: c.description || "",
          })),
        })),
      });
      set((s) => ({ boards: [...s.boards, created] }));
      return created;
    } catch (err) {
      console.error("Failed to create board:", err.message);
      return null;
    }
  },

  updateProfile: async (data) => {
    try {
      const { user } = await api.updateProfile(data);
      set({ user, profile: user });
      return { ok: true, user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },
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
  updateCard: (boardId, cardId, updates) => {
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
    }));

    const { title, description, due_date } = updates;
    if (
      title !== undefined ||
      description !== undefined ||
      due_date !== undefined
    ) {
      const board = get().boards.find((b) => b.id === boardId);
      const card = board?.lists
        .flatMap((l) => l.cards)
        .find((c) => c.id === cardId);
      api.updateCardDetails(cardId, {
        title: title !== undefined ? title : card?.title,
        description:
          description !== undefined ? description : card?.description,
        dueDate: due_date !== undefined ? due_date : card?.due_date,
      }) /
        (0).catch((err) =>
          console.error("Failed to save card details:", err.message),
        );
    }
  },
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
  addChecklistItem: async (boardId, cardId, text) => {
    try {
      const item = await api.addChecklistItem({ card_id: cardId, text });
      set((s) => ({
        boards: s.boards.map((b) =>
          b.id === boardId
            ? {
                ...b,
                lists: b.lists.map((l) => ({
                  ...l,
                  cards: l.cards.map((c) =>
                    c.id === cardId
                      ? { ...c, checklist: [...c.checklist, item] }
                      : c,
                  ),
                })),
              }
            : b,
        ),
      }));
    } catch (err) {
      console.error("Failed to add checklist item:", err.message);
    }
  },
  workspaceMembers: [],

  fetchWorkspaceMembers: async () => {
    const { workspace } = get();
    if (!workspace) return;
    try {
      const members = await api.getWorkspaceMembers(workspace.id);
      set({ workspaceMembers: members });
    } catch (err) {
      console.error("Failed to fetch workspace members:", err.message);
    }
  },

  addWorkspaceMember: async (userId, role) => {
    const { workspace } = get();
    if (!workspace) return null;
    try {
      const member = await api.addWorkspaceMember({
        workspaceId: workspace.id,
        userId,
        role: role || "member",
      });
      set((s) => ({ workspaceMembers: [...s.workspaceMembers, member] }));
      return member;
    } catch (err) {
      console.error("Failed to add member:", err.message);
      return null;
    }
  },

  addLabel: async (boardId, cardId, label) => {
    try {
      const newLabel = await api.addLabel({ card_id: cardId, label });
      set((s) => ({
        boards: s.boards.map((b) =>
          b.id === boardId
            ? {
                ...b,
                lists: b.lists.map((l) => ({
                  ...l,
                  cards: l.cards.map((c) =>
                    c.id === cardId
                      ? { ...c, labels: [...c.labels, newLabel] }
                      : c,
                  ),
                })),
              }
            : b,
        ),
      }));
    } catch (err) {
      console.error("Failed to add label:", err.message);
    }
  },

  deleteLabel: async (boardId, cardId, labelId) => {
    const prevBoards = get().boards;
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.map((c) =>
                  c.id === cardId
                    ? {
                        ...c,
                        labels: c.labels.filter((lb) => lb.id !== labelId),
                      }
                    : c,
                ),
              })),
            }
          : b,
      ),
    }));
    try {
      await api.deleteLabel(labelId);
    } catch (err) {
      set({ boards: prevBoards });
      console.error("Failed to delete label:", err.message);
    }
  },

  addAssignee: async (boardId, cardId, userId) => {
    try {
      const user = await api.addAssignee({ card_id: cardId, user_id: userId });
      set((s) => ({
        boards: s.boards.map((b) =>
          b.id === boardId
            ? {
                ...b,
                lists: b.lists.map((l) => ({
                  ...l,
                  cards: l.cards.map((c) =>
                    c.id === cardId
                      ? { ...c, assignees: [...c.assignees, user] }
                      : c,
                  ),
                })),
              }
            : b,
        ),
      }));
    } catch (err) {
      console.error("Failed to add assignee:", err.message);
    }
  },

  removeAssignee: async (boardId, cardId, userId) => {
    const prevBoards = get().boards;
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.map((c) =>
                  c.id === cardId
                    ? {
                        ...c,
                        assignees: c.assignees.filter((a) => a.id !== userId),
                      }
                    : c,
                ),
              })),
            }
          : b,
      ),
    }));
    try {
      await api.removeAssignee(cardId, userId);
    } catch (err) {
      set({ boards: prevBoards });
      console.error("Failed to remove assignee:", err.message);
    }
  },

  logTime: async (boardId, cardId, additionalMinutes) => {
    const { boards } = get();
    const board = boards.find((b) => b.id === boardId);
    const card = board?.lists
      .flatMap((l) => l.cards)
      .find((c) => c.id === cardId);
    const newTotal = (card?.time_logged_minutes || 0) + additionalMinutes;
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.map((c) =>
                  c.id === cardId ? { ...c, time_logged_minutes: newTotal } : c,
                ),
              })),
            }
          : b,
      ),
    }));
    try {
      await api.updateCardTime(cardId, newTotal);
    } catch (err) {
      console.error("Failed to save time:", err.message);
    }
  },

  toggleChecklistItem: async (boardId, cardId, itemId, isDone) => {
    // optimistic update
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.map((c) =>
                  c.id === cardId
                    ? {
                        ...c,
                        checklist: c.checklist.map((item) =>
                          item.id === itemId
                            ? { ...item, is_done: isDone }
                            : item,
                        ),
                      }
                    : c,
                ),
              })),
            }
          : b,
      ),
    }));
    try {
      await api.toggleChecklistItem(itemId, isDone);
    } catch (err) {
      console.error("Failed to toggle checklist item:", err.message);
    }
  },

  deleteChecklistItem: async (boardId, cardId, itemId) => {
    const prevBoards = get().boards;
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.map((c) =>
                  c.id === cardId
                    ? {
                        ...c,
                        checklist: c.checklist.filter(
                          (item) => item.id !== itemId,
                        ),
                      }
                    : c,
                ),
              })),
            }
          : b,
      ),
    }));
    try {
      await api.deleteChecklistItem(itemId);
    } catch (err) {
      set({ boards: prevBoards });
      console.error("Failed to delete checklist item:", err.message);
    }
  },

  addComment: async (boardId, cardId, text) => {
    try {
      const comment = await api.addComment({ card_id: cardId, text });
      set((s) => ({
        boards: s.boards.map((b) =>
          b.id === boardId
            ? {
                ...b,
                lists: b.lists.map((l) => ({
                  ...l,
                  cards: l.cards.map((c) =>
                    c.id === cardId
                      ? { ...c, comments: [...c.comments, comment] }
                      : c,
                  ),
                })),
              }
            : b,
        ),
      }));
    } catch (err) {
      console.error("Failed to add comment:", err.message);
    }
  },

  deleteComment: async (boardId, cardId, commentId) => {
    const prevBoards = get().boards;
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.map((c) =>
                  c.id === cardId
                    ? {
                        ...c,
                        comments: c.comments.filter(
                          (cm) => cm.id !== commentId,
                        ),
                      }
                    : c,
                ),
              })),
            }
          : b,
      ),
    }));
    try {
      await api.deleteComment(commentId);
    } catch (err) {
      set({ boards: prevBoards });
      console.error("Failed to delete comment:", err.message);
    }
  },

  deleteCard: async (boardId, cardId) => {
    const prevBoards = get().boards;

    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.filter((c) => c.id !== cardId),
              })),
            }
          : b,
      ),
    }));

    try {
      await api.deleteCard(cardId);
    } catch (err) {
      set({ boards: prevBoards });
      console.error("Failed to delete card:", err.message);
    }
  },

  fetchNotifications: async () => {
    try {
      const notifications = await api.getNotifications();
      set({ notifications });
    } catch (err) {
      console.error("Failed to fetch notifications:", err.message);
    }
  },

  markAllNotificationsRead: async () => {
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, is_read: true })),
    }));
    try {
      await api.markAllNotificationsRead();
    } catch (err) {
      console.error("Failed to mark notifications read:", err.message);
    }
  },

  sendInvite: async (inviteeUserId) => {
    const { workspace } = get();
    if (!workspace) return false;
    try {
      await api.sendInvite({ workspaceId: workspace.id, inviteeUserId });
      return true;
    } catch (err) {
      console.error("Failed to send invite:", err.message);
      return false;
    }
  },

  acceptInvite: async (inviteId) => {
    try {
      await api.acceptInvite(inviteId);
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.related_id === inviteId ? { ...n, is_read: true } : n,
        ),
      }));
      return true;
    } catch (err) {
      console.error("Failed to accept invite:", err.message);
      return false;
    }
  },

  rejectInvite: async (inviteId) => {
    try {
      await api.rejectInvite(inviteId);
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.related_id === inviteId ? { ...n, is_read: true } : n,
        ),
      }));
      return true;
    } catch (err) {
      console.error("Failed to reject invite:", err.message);
      return false;
    }
  },
  sendInvite: async (inviteeUserId, boardId = null) => {
    const { workspace } = get();
    if (!workspace) return false;
    try {
      await api.sendInvite({
        workspaceId: workspace.id,
        boardId,
        inviteeUserId,
      });
      return true;
    } catch (err) {
      console.error("Failed to send invite:", err.message);
      return false;
    }
  },
  toggleCardComplete: async (boardId, cardId, isCompleted) => {
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.map((c) =>
                  c.id === cardId
                    ? {
                        ...c,
                        is_completed: isCompleted,
                        completed_at: isCompleted
                          ? new Date().toISOString()
                          : null,
                      }
                    : c,
                ),
              })),
            }
          : b,
      ),
    }));
    try {
      await api.toggleCardComplete(cardId, isCompleted);
    } catch (err) {
      console.error("Failed to toggle card completion:", err.message);
    }
  },
  completeOnboarding: async (data) => {
    try {
      const { user } = await api.completeOnboarding(data);
      set({ user, profile: user });
      return true;
    } catch (err) {
      console.error("Failed to complete onboarding:", err.message);
      return false;
    }
  },
  tourActive: null,

  startTour: (id) => set({ tourActive: id }),

  finishTour: async (id) => {
    set({ tourActive: null });
    try {
      const { user } = await api.markTourSeen(id);
      set({ user, profile: user });
    } catch (err) {
      console.error("Failed to save tour progress:", err.message);
    }
  },

  replayTour: async () => {
    try {
      const { user } = await api.resetTours();
      set({ user, profile: user, tourActive: null });
      return true;
    } catch (err) {
      console.error("Failed to reset tour:", err.message);
      return false;
    }
  },
  renameBoard: async (boardId, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      await api.updateBoard(boardId, trimmed);
    } catch (err) {
      console.error("Failed to rename board:", err.message);
    }
  },
}));
