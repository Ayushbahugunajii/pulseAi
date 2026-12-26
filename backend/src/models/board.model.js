import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";
import { toTitleCase } from "../utils/text.js";

export const BoardModel = {
  async getAllByWorkspace(workspaceId) {
    const [rows] = await pool.query(
      `SELECT boards.*,
              (SELECT COUNT(*) FROM lists WHERE lists.board_id = boards.id) AS list_count,
              (SELECT COUNT(*) FROM cards
                 JOIN lists ON lists.id = cards.list_id
                WHERE lists.board_id = boards.id) AS card_count,
              (SELECT COUNT(*) FROM cards
                 JOIN lists ON lists.id = cards.list_id
                WHERE lists.board_id = boards.id AND cards.is_completed = 1) AS completed_card_count
         FROM boards WHERE workspace_id = ? ORDER BY created_at ASC`,
      [workspaceId],
    );
    return rows;
  },

  async create({ workspaceId, name, color, createdBy = null }) {
    const id = randomUUID();
    const titleCasedName = toTitleCase(name);
    await pool.query(
      "INSERT INTO boards (id, name, workspace_id, color, created_by) VALUES (?, ?, ?, ?, ?)",
      [id, titleCasedName, workspaceId, color, createdBy],
    );
    const [rows] = await pool.query("SELECT * FROM boards WHERE id = ?", [id]);
    return rows[0];
  },

  //for all homepage project
  async getAllForUser(userId) {
    const [rows] = await pool.query(
      `SELECT DISTINCT boards.*, workspaces.name AS workspace_name,
              (SELECT COUNT(*) FROM lists WHERE lists.board_id = boards.id) AS list_count,
              (SELECT COUNT(*) FROM cards
                 JOIN lists ON lists.id = cards.list_id
                WHERE lists.board_id = boards.id) AS card_count,
              (SELECT COUNT(*) FROM cards
                 JOIN lists ON lists.id = cards.list_id
                WHERE lists.board_id = boards.id AND (cards.is_completed = 0 OR cards.is_completed IS NULL)) AS open_card_count,
              (SELECT COUNT(*) FROM cards
                 JOIN lists ON lists.id = cards.list_id
                WHERE lists.board_id = boards.id AND cards.is_completed = 1) AS completed_card_count,
              (SELECT COUNT(*) FROM cards
                 JOIN lists ON lists.id = cards.list_id
                WHERE lists.board_id = boards.id
                  AND (cards.is_completed = 0 OR cards.is_completed IS NULL)
                  AND cards.due_date IS NOT NULL
                  AND DATE(cards.due_date) >= CURDATE()
                  AND DATE(cards.due_date) <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)) AS due_this_week_count,
              (SELECT COUNT(*) FROM cards
                 JOIN lists ON lists.id = cards.list_id
                WHERE lists.board_id = boards.id
                  AND (cards.is_completed = 0 OR cards.is_completed IS NULL)
                  AND cards.due_date IS NOT NULL
                  AND DATE(cards.due_date) < CURDATE()) AS overdue_count
         FROM boards
         JOIN workspaces ON boards.workspace_id = workspaces.id
         LEFT JOIN workspace_members
           ON boards.workspace_id = workspace_members.workspace_id
          AND workspace_members.user_id = ?
         LEFT JOIN board_members
           ON boards.id = board_members.board_id
          AND board_members.user_id = ?
        WHERE workspace_members.user_id IS NOT NULL
           OR board_members.user_id IS NOT NULL
        ORDER BY boards.created_at DESC`,
      [userId, userId],
    );
    return rows;
  },

  async getWeeklySummaryForUser(userId) {
    const [rows] = await pool.query(
      `SELECT DISTINCT
          c.id, c.title, c.due_date, c.is_completed, c.completed_at, c.created_at,
          l.name AS list_name,
          b.id AS board_id, b.name AS board_name, b.color AS board_color
       FROM cards c
       JOIN lists l ON l.id = c.list_id
       JOIN boards b ON b.id = l.board_id
       LEFT JOIN workspace_members wm
         ON b.workspace_id = wm.workspace_id AND wm.user_id = ?
       LEFT JOIN board_members bm
         ON b.id = bm.board_id AND bm.user_id = ?
       WHERE (wm.user_id IS NOT NULL OR bm.user_id IS NOT NULL)
         AND (
           ((c.is_completed = 0 OR c.is_completed IS NULL) AND c.due_date IS NOT NULL AND DATE(c.due_date) <= DATE_ADD(CURDATE(), INTERVAL 7 DAY))
           OR (c.is_completed = 1 AND c.completed_at >= DATE_SUB(NOW(), INTERVAL 7 DAY))
           OR c.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
         )
       ORDER BY c.is_completed ASC, COALESCE(c.due_date, c.created_at) ASC
       LIMIT 30`,
      [userId, userId],
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const dueThisWeekCards = [];
    const overdueCards = [];
    const completedThisWeekCards = [];
    const recentCreatedCards = [];
    const seenDueIds = new Set();
    const weekAgo = new Date(Date.now() - 7 * 86400000);

    for (const row of rows) {
      if (row.is_completed) {
        if (row.completed_at && new Date(row.completed_at) >= weekAgo) {
          completedThisWeekCards.push(row);
        }
        continue;
      }
      if (row.due_date) {
        const due = new Date(row.due_date);
        due.setHours(0, 0, 0, 0);
        if (due < today) {
          overdueCards.push({ ...row, is_overdue: true });
          seenDueIds.add(row.id);
          continue;
        } else if (due <= nextWeek) {
          dueThisWeekCards.push({ ...row, is_overdue: false });
          seenDueIds.add(row.id);
          continue;
        }
      }
      if (row.created_at && new Date(row.created_at) >= weekAgo && !seenDueIds.has(row.id)) {
        recentCreatedCards.push(row);
      }
    }

    return {
      dueThisWeekCount: dueThisWeekCards.length,
      overdueCount: overdueCards.length,
      completedThisWeekCount: completedThisWeekCards.length,
      recentCreatedCount: recentCreatedCards.length,
      dueCards: [...overdueCards, ...dueThisWeekCards],
      recentCompleted: completedThisWeekCards,
      recentCreated: recentCreatedCards,
      updatedAt: new Date().toISOString(),
    };
  },

  async update(boardId, name) {
    const titleCasedName = toTitleCase(name);
    await pool.query("UPDATE boards SET name = ? WHERE id = ?", [
      titleCasedName,
      boardId,
    ]);
  },

  async delete(boardId) {
    await pool.query("DELETE FROM boards WHERE id = ?", [boardId]);
  },

  async getById(boardId) {
    const [rows] = await pool.query("SELECT * FROM boards WHERE id = ?", [
      boardId,
    ]);
    return rows[0];
  },
  async findForUser(boardId, userId) {
    const [rows] = await pool.query(
      `SELECT b.*
         FROM boards b
         JOIN workspace_members wm ON wm.workspace_id = b.workspace_id
        WHERE b.id = ? AND wm.user_id = ?
        LIMIT 1`,
      [boardId, userId],
    );
    return rows[0] || null;
  },

  async deleteCascade(boardId) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.query(
        `DELETE c FROM cards c
           JOIN lists l ON l.id = c.list_id
          WHERE l.board_id = ?`,
        [boardId],
      );
      await conn.query("DELETE FROM lists WHERE board_id = ?", [boardId]);
      await conn.query("DELETE FROM boards WHERE id = ?", [boardId]);

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
  async addMember({ boardId, userId, role }) {
    const [existing] = await pool.query(
      "SELECT id FROM board_members WHERE board_id = ? AND user_id = ?",
      [boardId, userId],
    );
    if (existing.length > 0) return;

    const id = randomUUID();
    await pool.query(
      "INSERT INTO board_members (id, board_id, user_id, role) VALUES (?, ?, ?, ?)",
      [id, boardId, userId, role || "member"],
    );
  },
  async createWithContent({ workspaceId, name, color, lists, createdBy }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const boardId = randomUUID();
      const titleCasedBoardName = toTitleCase(name);
      await conn.query(
        "INSERT INTO boards (id, name, workspace_id, color, created_by) VALUES (?, ?, ?, ?, ?)",
        [boardId, titleCasedBoardName, workspaceId, color, createdBy || null],
      );

      const outLists = [];
      for (let li = 0; li < lists.length; li++) {
        const listId = randomUUID();
        const titleCasedListName = toTitleCase(lists[li].name);
        await conn.query(
          "INSERT INTO lists (id, board_id, name, position) VALUES (?, ?, ?, ?)",
          [listId, boardId, titleCasedListName, li],
        );

        const outCards = [];
        for (let ci = 0; ci < lists[li].cards.length; ci++) {
          const c = lists[li].cards[ci];
          const cardId = randomUUID();
          const titleCasedCardTitle = toTitleCase(c.title);
          await conn.query(
            "INSERT INTO cards (id, list_id, title, description, position, created_by) VALUES (?, ?, ?, ?, ?, ?)",
            [cardId, listId, titleCasedCardTitle, c.description, ci, createdBy],
          );
          outCards.push({
            id: cardId,
            list_id: listId,
            title: titleCasedCardTitle,
            description: c.description,
            position: ci,
            due_date: null,
            created_by: createdBy,
            created_at: new Date().toISOString(),
            is_completed: 0,
            assignees: [],
            labels: [],
            checklist: [],
            comments: [],
            time_logged_minutes: 0,
          });
        }

        outLists.push({
          id: listId,
          board_id: boardId,
          name: titleCasedListName,
          position: li,
          cards: outCards,
        });
      }

      await conn.commit();
      const [rows] = await conn.query("SELECT * FROM boards WHERE id = ?", [
        boardId,
      ]);
      return { ...rows[0], lists: outLists };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};
