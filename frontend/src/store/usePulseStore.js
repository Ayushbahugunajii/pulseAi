import { create } from "zustand";
import { users as seedUsers } from "@/lib/mockData";
import { api, tokenStorage } from "@/lib/api";
import { toTitleCase } from "@/lib/utils";

export function applyThemePreference(theme) {
  const safeTheme = ["light", "slate", "dark"].includes(theme) ? theme : "light";
  try {
    document.documentElement.setAttribute("data-theme", safeTheme);
    localStorage.setItem("pulse_theme", safeTheme);
  } catch {}
}

// Apply saved theme immediately on load
try {
  const saved = localStorage.getItem("pulse_theme");
  if (saved) applyThemePreference(saved);
} catch {}

export const usePulseStore = create((set, get) => ({
  authLoading: false,
  authError: "",

  plan: {
    plan: "free",
    raw_plan: "free",
    is_premium: false,
    expires_at: null,
    limits: {
      boards: 3,
      members: 5,
      ai_subtasks_comments_per_day: 5,
      ai_board_generation_total: 2,
      views: ["board", "workload", "timeline", "analytics"],
      templates_free: 4,
      automations: 2,
      board_colors: "presets_5",
      export_csv: false,
    },
    usage: {
      boards: 0,
      members: 0,
      ai_subtasks_comments_today: 0,
      ai_board_generation_total: 0,
    },
  },
  upgradeModalOpen: false,
  upgradeHeadline: "",
  hasPromptedPremiumThisOpen: false,
  activationModalOpen: false,
  selectedPlanForActivation: null,

  // Sipper / Slack state
  slackOpen: false,
  slackUnreadTotal: 0,
  slackShareCard: null,
  sipperRefreshTick: 0,
  boardChannelPrompt: null,
  openSlack: () => set({ slackOpen: true }),
  closeSlack: () => set({ slackOpen: false }),
  toggleSlack: () => set((s) => ({ slackOpen: !s.slackOpen })),
  setSlackUnreadTotal: (count) => set({ slackUnreadTotal: count }),
  setSlackShareCard: (card) => set({ slackShareCard: card, slackOpen: true }),
  triggerSipperRefresh: () =>
    set((s) => ({ sipperRefreshTick: s.sipperRefreshTick + 1 })),
  closeBoardChannelPrompt: () => set({ boardChannelPrompt: null }),

  activities: (() => {
    try {
      const stored = localStorage.getItem("pulse_activity_log");
      if (stored) return JSON.parse(stored);
    } catch {}
    return [
      {
        id: "act-1",
        type: "ai",
        userName: "Pulse AI",
        cardTitle: "Sprint Architecture",
        details: "AI assistant planned 4 new sprint starter tasks and verified workflow",
        timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      },
      {
        id: "act-2",
        type: "complete",
        userName: "Ayush",
        cardTitle: "Landing page hero overhaul",
        details: "Completed card and marked status Done",
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      },
      {
        id: "act-3",
        type: "move",
        userName: "Ayush",
        cardTitle: "Authentication token middleware",
        details: 'Moved from "In Progress" to "Done"',
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      },
      {
        id: "act-4",
        type: "time",
        userName: "Ayush",
        cardTitle: "Database index optimization",
        details: "Logged 45 minutes of focused development time",
        timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
      },
      {
        id: "act-5",
        type: "create",
        userName: "Ayush",
        cardTitle: "Prepare weekly executive progress brief",
        details: 'Created new card in list "To Do"',
        timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
      },
    ];
  })(),

  logActivity: (payload) => {
    const user = get().user;
    const newAct = {
      id: "act-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      boardId: payload.boardId,
      cardId: payload.cardId,
      cardTitle: payload.cardTitle,
      type: payload.type || "edit",
      userName: payload.userName || user?.name || "Team Member",
      details: payload.details || `Updated ${payload.cardTitle || "card"}`,
      timestamp: new Date().toISOString(),
    };
    set((s) => {
      const next = [newAct, ...(s.activities || [])].slice(0, 100);
      try {
        localStorage.setItem("pulse_activity_log", JSON.stringify(next));
      } catch {}
      return { activities: next };
    });
  },

  openUpgradeModal: (headline) =>
    set({ upgradeModalOpen: true, upgradeHeadline: headline || "" }),
  closeUpgradeModal: () =>
    set({ upgradeModalOpen: false, upgradeHeadline: "" }),
  openActivationModal: (planName) =>
    set({
      activationModalOpen: true,
      selectedPlanForActivation: planName || "monthly",
      upgradeModalOpen: false,
    }),
  closeActivationModal: () =>
    set({ activationModalOpen: false, selectedPlanForActivation: null }),

  fetchPlan: async () => {
    try {
      const plan = await api.getPlan();
      const currentUser = get().user;
      const shouldPrompt =
        !!currentUser?.onboarding_completed &&
        !!plan &&
        !plan.is_premium &&
        !get().hasPromptedPremiumThisOpen;
      set({
        plan,
        ...(shouldPrompt
          ? {
              hasPromptedPremiumThisOpen: true,
              upgradeModalOpen: true,
              upgradeHeadline: "",
            }
          : {}),
      });
      return plan;
    } catch (err) {
      console.error("Failed to fetch plan:", err.message);
    }
  },

  activatePlan: async (planType, key) => {
    try {
      const res = await api.activatePlan({ plan: planType, key });
      if (res.plan) {
        set({ plan: res.plan });
      }
      return { ok: true, message: res.message, plan: res.plan };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },

  signup: async (name, email, password, dob) => {
    set({ authLoading: true, authError: "" });
    try {
      const { token, user, workspace, plan } = await api.signup(
        name,
        email,
        password,
        dob,
      );
      tokenStorage.set(token);
      applyThemePreference(user?.preferences?.theme);
      set({
        user,
        profile: user,
        workspace,
        plan: plan || get().plan,
        authLoading: false,
      });
      return true;
    } catch (err) {
      set({ authError: err.message, authLoading: false });
      return false;
    }
  },
  login: async (email, password) => {
    set({ authLoading: true, authError: "" });
    try {
      const { token, user, workspace, plan } = await api.login(email, password);
      tokenStorage.set(token);
      applyThemePreference(user?.preferences?.theme);
      set({
        user,
        profile: user,
        workspace,
        plan: plan || get().plan,
        authLoading: false,
      });
      return true;
    } catch (err) {
      set({ authError: err.message, authLoading: false });
      return false;
    }
  },
  googleAuth: async (payload) => {
    set({ authLoading: true, authError: "" });
    try {
      const res = await api.googleAuth(payload);
      tokenStorage.set(res.token);
      applyThemePreference(res.user?.preferences?.theme);
      set({
        user: res.user,
        profile: res.user,
        workspace: res.workspace,
        plan: res.plan || get().plan,
        authLoading: false,
      });
      return { ok: true, user: res.user };
    } catch (err) {
      set({ authError: err.message, authLoading: false });
      return { ok: false, error: err.message };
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
      const { user, workspace, plan } = await api.getMe();
      applyThemePreference(user?.preferences?.theme);
      set({
        user,
        profile: user,
        workspace,
        plan: plan || get().plan,
        authChecked: true,
      });
    } catch {
      tokenStorage.clear();
      set({ user: null, workspace: null, authChecked: true });
    }
  },
  logout: () => {
    tokenStorage.clear();
    set({
      user: null,
      workspace: null,
      boards: [],
      notifications: [],
      weeklySummary: null,
      slackOpen: false,
      boardChannelPrompt: null,
      slackUnreadTotal: 0,
      hasPromptedPremiumThisOpen: false,
      upgradeModalOpen: false,
      upgradeHeadline: "",
      calendarModalOpen: false,
      calendarBoardId: null,
      calendarTasksByBoard: {},
      calendarPermissionsByBoard: {},
      calendarMembersByBoard: {},
    });
  },
  user: null,
  workspace: null,
  boards: [],
  weeklySummary: null,
  notifications: [],
  calendarModalOpen: false,
  calendarBoardId: null,
  calendarTasksByBoard: {},
  calendarPermissionsByBoard: {},
  calendarMembersByBoard: {},
  profile: seedUsers[0],
  activeTimer: null,
  setTimer: (timer) => set({ activeTimer: timer }),
  fetchWeeklySummary: async () => {
    const { user } = get();
    if (!user?.id) return;
    try {
      const summary = await api.getWeeklySummary(user.id);
      set({ weeklySummary: summary });
    } catch (err) {
      console.error("Failed to fetch weekly summary:", err.message);
    }
  },
  fetchBoards: async () => {
    const { user } = get();
    if (!user) return;
    try {
      const fetched = await api.getBoardsForUser(user.id);
      set((s) => ({
        boards: fetched.map((b) => {
          const existing = s.boards.find((eb) => eb.id === b.id);
          return {
            ...b,
            lists:
              existing && existing.lists && existing.lists.length > 0
                ? existing.lists
                : b.lists || [],
          };
        }),
      }));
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
  setBoardFull: (board) => {
    if (!board?.id) return;
    set((s) => ({
      boards: s.boards.some((b) => b.id === board.id)
        ? s.boards.map((b) =>
            b.id === board.id ? { ...board, lists: board.lists || [] } : b,
          )
        : [...s.boards, { ...board, lists: board.lists || [] }],
    }));
  },
  addBoard: async (board) => {
    try {
      let workspace = get().workspace;
      if (!workspace?.id) {
        try {
          const me = await api.getMe();
          if (me?.workspace) {
            workspace = me.workspace;
            set({ workspace, user: me.user });
          }
        } catch {
          // Ignore
        }
      }

      if (!workspace?.id) {
        throw new Error("No active workspace found. Please refresh the page.");
      }

      const formattedName = toTitleCase(board.name);
      const created = await api.createBoardFull({
        workspace_id: workspace.id,
        name: formattedName,
        color: board.color,
        lists: (board.lists || []).map((l) => ({
          name: toTitleCase(l.name),
          cards: (l.cards || []).map((c) => ({
            title: toTitleCase(typeof c === "string" ? c : c?.title || ""),
            description: typeof c === "object" && c ? c.description || "" : "",
          })),
        })),
      });
      set((s) => ({
        boards: [...s.boards, created],
        // Show "Would you like to create a Sipper channel for this board?" for ALL users (Free & Premium)
        boardChannelPrompt: created,
      }));
      get().fetchPlan();
      get().fetchWeeklySummary();
      return created;
    } catch (err) {
      if (err.code === "PLAN_LIMIT") {
        get().openUpgradeModal(err.message);
      }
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
  updatePreferences: async (prefs) => {
    try {
      if (prefs?.theme) applyThemePreference(prefs.theme);
      const { user } = await api.updatePreferences(prefs);
      set({ user, profile: user });
      return { ok: true, user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },
  changePassword: async (currentPassword, newPassword) => {
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      if (res.user) set({ user: res.user, profile: res.user });
      return { ok: true, message: res.message };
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
    const formattedName = toTitleCase(name);
    if (!formattedName) return;
    const board = get().boards.find((b) => b.id === boardId);
    const position = board ? board.lists.length : 0;
    try {
      const list = await api.createList({ boardId, name: formattedName, position });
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
  renameList: async (boardId, listId, name) => {
    const formattedName = toTitleCase(name);
    if (!formattedName) return;
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) =>
                l.id === listId ? { ...l, name: formattedName } : l,
              ),
            }
          : b,
      ),
    }));
    try {
      await api.renameList(listId, formattedName);
    } catch (err) {
      console.error("Failed to rename list:", err.message);
    }
  },
  addCard: async (boardId, listId, title) => {
    const formattedTitle = toTitleCase(title);
    if (!formattedTitle) return;
    const { boards, user } = get();
    const board = boards.find((b) => b.id === boardId);
    const list = board?.lists.find((l) => l.id === listId);
    const position = list ? list.cards.length : 0;
    try {
      const card = await api.createCard({
        listId,
        title: formattedTitle,
        description: "",
        position,
        createdBy: user?.id,
      });
      const fullCard = {
        ...card,
        title: formattedTitle,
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
      get().fetchWeeklySummary();
    } catch (err) {
      console.error("Failed to create card:", err.message);
    }
  },
  updateCard: (boardId, cardId, updates) => {
    const formattedUpdates = { ...updates };
    if (updates.title !== undefined) {
      formattedUpdates.title = toTitleCase(updates.title);
    }
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId
          ? {
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cards: l.cards.map((c) =>
                  c.id === cardId ? { ...c, ...formattedUpdates } : c,
                ),
              })),
            }
          : b,
      ),
    }));

    const { title, description, due_date } = formattedUpdates;
    if (
      title !== undefined ||
      description !== undefined ||
      due_date !== undefined
    ) {
      const board = get().boards.find((b) => b.id === boardId);
      const card = board?.lists
        .flatMap((l) => l.cards)
        .find((c) => c.id === cardId);
      api
        .updateCardDetails(cardId, {
          title: title !== undefined ? title : card?.title,
          description:
            description !== undefined ? description : card?.description,
          dueDate: due_date !== undefined ? due_date : card?.due_date,
        })
        .then(() => get().fetchWeeklySummary())
        .catch((err) =>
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
      get().fetchWeeklySummary();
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

  sendInvite: async (inviteeUserId, boardId = null) => {
    const { workspace } = get();
    if (!workspace) return false;
    try {
      await api.sendInvite({
        workspaceId: workspace.id,
        boardId,
        inviteeUserId,
      });
      get().fetchPlan();
      return true;
    } catch (err) {
      if (err.code === "PLAN_LIMIT") {
        get().openUpgradeModal(err.message);
      }
      console.error("Failed to send invite:", err.message);
      return false;
    }
  },

  acceptInvite: async (inviteId) => {
    try {
      await api.acceptInvite(inviteId);
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.invite_id === inviteId || n.related_id === inviteId
            ? { ...n, is_read: true }
            : n,
        ),
      }));
      await Promise.all([
        get().fetchNotifications(),
        get().fetchBoards(),
        get().fetchWorkspaceMembers(),
        get().fetchPlan(),
      ]);
      get().triggerSipperRefresh();
      return true;
    } catch (err) {
      if (err.code === "PLAN_LIMIT") {
        get().openUpgradeModal(err.message);
      }
      console.error("Failed to accept invite:", err.message);
      return false;
    }
  },

  rejectInvite: async (inviteId) => {
    try {
      await api.rejectInvite(inviteId);
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.invite_id === inviteId || n.related_id === inviteId
            ? { ...n, is_read: true }
            : n,
        ),
      }));
      await get().fetchNotifications();
      return true;
    } catch (err) {
      console.error("Failed to reject invite:", err.message);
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
      get().fetchWeeklySummary();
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
    const formatted = toTitleCase(name);
    if (!formatted) return;
    set((s) => ({
      boards: s.boards.map((b) =>
        b.id === boardId ? { ...b, name: formatted } : b,
      ),
    }));
    try {
      await api.updateBoard(boardId, formatted);
    } catch (err) {
      console.error("Failed to rename board:", err.message);
    }
  },
  openCalendarModal: (boardId = null) =>
    set((s) => ({
      calendarModalOpen: true,
      calendarBoardId: boardId || s.boards[0]?.id || null,
    })),
  closeCalendarModal: () => set({ calendarModalOpen: false }),
  fetchCalendarTasks: async (boardId, params = {}) => {
    if (!boardId) return null;
    try {
      const data = await api.getCalendarTasks(boardId, params);
      set((s) => ({
        calendarTasksByBoard: {
          ...s.calendarTasksByBoard,
          [boardId]: data.tasks || [],
        },
        calendarPermissionsByBoard: {
          ...s.calendarPermissionsByBoard,
          [boardId]: data.permissions || {
            is_board_owner: false,
            can_create_unlinked: false,
            creatable_card_ids: [],
            can_manage_any: false,
          },
        },
        calendarMembersByBoard: {
          ...s.calendarMembersByBoard,
          [boardId]: data.mentionable_members || [],
        },
      }));
      return data;
    } catch (err) {
      console.error("Failed to fetch calendar tasks:", err.message);
      return null;
    }
  },
  createCalendarTask: async (payload) => {
    const created = await api.createCalendarTask(payload);
    set((s) => {
      const existing = s.calendarTasksByBoard[created.board_id] || [];
      return {
        calendarTasksByBoard: {
          ...s.calendarTasksByBoard,
          [created.board_id]: [...existing, created].sort((a, b) =>
            `${a.task_date} ${a.start_time}`.localeCompare(
              `${b.task_date} ${b.start_time}`,
            ),
          ),
        },
      };
    });
    return created;
  },
  updateCalendarTask: async (taskId, payload) => {
    const updated = await api.updateCalendarTask(taskId, payload);
    set((s) => {
      const existing = s.calendarTasksByBoard[updated.board_id] || [];
      return {
        calendarTasksByBoard: {
          ...s.calendarTasksByBoard,
          [updated.board_id]: existing
            .map((t) => (t.id === updated.id ? updated : t))
            .sort((a, b) =>
              `${a.task_date} ${a.start_time}`.localeCompare(
                `${b.task_date} ${b.start_time}`,
              ),
            ),
        },
      };
    });
    return updated;
  },
  deleteCalendarTask: async (boardId, taskId) => {
    await api.deleteCalendarTask(taskId);
    set((s) => ({
      calendarTasksByBoard: {
        ...s.calendarTasksByBoard,
        [boardId]: (s.calendarTasksByBoard[boardId] || []).filter(
          (t) => t.id !== taskId,
        ),
      },
    }));
  },
}));
