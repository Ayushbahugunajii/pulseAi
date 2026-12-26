import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

const SELECT_TASK_SQL = `
  SELECT ct.id,
         ct.board_id,
         ct.card_id,
         ct.title,
         ct.description,
         DATE_FORMAT(ct.task_date, '%Y-%m-%d') AS task_date,
         TIME_FORMAT(ct.start_time, '%H:%i') AS start_time,
         TIME_FORMAT(ct.end_time, '%H:%i') AS end_time,
         ct.created_by,
         ct.created_at,
         ct.updated_at,
         c.title AS linked_card_title,
         c.created_by AS card_created_by,
         u.name AS created_by_name
    FROM calendar_tasks ct
    LEFT JOIN cards c ON c.id = ct.card_id
    LEFT JOIN users u ON u.id = ct.created_by
`;

async function attachAssignees(tasks) {
  if (!tasks.length) return [];
  const taskIds = tasks.map((t) => t.id);
  const placeholders = taskIds.map(() => "?").join(", ");
  const [rows] = await pool.query(
    `SELECT cta.task_id, u.id, u.name, u.email, u.avatar_url
       FROM calendar_task_assignees cta
       JOIN users u ON u.id = cta.user_id
      WHERE cta.task_id IN (${placeholders})
      ORDER BY u.name ASC`,
    taskIds,
  );

  const byTask = new Map();
  for (const r of rows) {
    if (!byTask.has(r.task_id)) byTask.set(r.task_id, []);
    byTask.get(r.task_id).push({
      id: r.id,
      name: r.name,
      email: r.email,
      avatar_url: r.avatar_url,
    });
  }

  return tasks.map((t) => ({
    ...t,
    assignees: byTask.get(t.id) || [],
  }));
}

export const CalendarModel = {
  async getBoardAccessAndRole(boardId, userId) {
    const [boardRows] = await pool.query(
      `SELECT b.*, w.owner_id AS workspace_owner_id
         FROM boards b
         JOIN workspaces w ON w.id = b.workspace_id
        WHERE b.id = ?
        LIMIT 1`,
      [boardId],
    );
    const board = boardRows[0];
    if (!board) return { board: null, hasAccess: false, isBoardOwner: false };

    const [wmRows] = await pool.query(
      "SELECT role FROM workspace_members WHERE workspace_id = ? AND user_id = ? LIMIT 1",
      [board.workspace_id, userId],
    );
    const [bmRows] = await pool.query(
      "SELECT role FROM board_members WHERE board_id = ? AND user_id = ? LIMIT 1",
      [boardId, userId],
    );
    const [invRows] = await pool.query(
      "SELECT id FROM invites WHERE board_id = ? AND invited_user_id = ? AND status = 'accepted' LIMIT 1",
      [boardId, userId],
    );

    const wmRole = wmRows[0]?.role || null;
    const bmRole = bmRows[0]?.role || null;
    const hasAcceptedBoardInvite = invRows.length > 0;

    const isBoardOwner =
      board.created_by === userId ||
      board.workspace_owner_id === userId ||
      wmRole === "owner" ||
      bmRole === "owner";

    const hasAccess =
      isBoardOwner ||
      wmRows.length > 0 ||
      bmRows.length > 0 ||
      hasAcceptedBoardInvite;

    return { board, hasAccess, isBoardOwner };
  },

  async getCardOnBoard(cardId, boardId) {
    const [rows] = await pool.query(
      `SELECT c.id, c.title, c.created_by, l.board_id
         FROM cards c
         JOIN lists l ON l.id = c.list_id
        WHERE c.id = ? AND l.board_id = ?
        LIMIT 1`,
      [cardId, boardId],
    );
    return rows[0] || null;
  },

  async getCreatableCardIdsForUser(boardId, userId) {
    const [rows] = await pool.query(
      `SELECT c.id
         FROM cards c
         JOIN lists l ON l.id = c.list_id
        WHERE l.board_id = ? AND c.created_by = ?`,
      [boardId, userId],
    );
    return rows.map((r) => r.id);
  },

  async getMentionableMembers(boardId, workspaceId) {
    const [rows] = await pool.query(
      `SELECT DISTINCT u.id, u.name, u.email, u.avatar_url
         FROM users u
        WHERE u.id IN (
          SELECT b.created_by FROM boards b WHERE b.id = ? AND b.created_by IS NOT NULL
          UNION
          SELECT w.owner_id FROM workspaces w WHERE w.id = ? AND w.owner_id IS NOT NULL
          UNION
          SELECT wm.user_id FROM workspace_members wm WHERE wm.workspace_id = ?
          UNION
          SELECT bm.user_id FROM board_members bm WHERE bm.board_id = ?
          UNION
          SELECT i.invited_user_id FROM invites i WHERE i.board_id = ? AND i.status = 'accepted'
        )
        ORDER BY u.name ASC`,
      [boardId, workspaceId, workspaceId, boardId, boardId],
    );
    return rows;
  },

  async getByBoard(boardId, { startDate, endDate } = {}) {
    let sql = `${SELECT_TASK_SQL} WHERE ct.board_id = ?`;
    const params = [boardId];

    if (startDate && endDate) {
      sql += " AND ct.task_date BETWEEN ? AND ?";
      params.push(startDate, endDate);
    } else if (startDate) {
      sql += " AND ct.task_date >= ?";
      params.push(startDate);
    } else if (endDate) {
      sql += " AND ct.task_date <= ?";
      params.push(endDate);
    }

    sql += " ORDER BY ct.task_date ASC, ct.start_time ASC, ct.created_at ASC";
    const [rows] = await pool.query(sql, params);
    return attachAssignees(rows);
  },

  async getById(taskId) {
    const [rows] = await pool.query(
      `${SELECT_TASK_SQL} WHERE ct.id = ? LIMIT 1`,
      [taskId],
    );
    if (!rows[0]) return null;
    const withAssignees = await attachAssignees(rows);
    return withAssignees[0] || null;
  },

  async create({
    boardId,
    cardId,
    title,
    description,
    taskDate,
    startTime,
    endTime,
    createdBy,
    assigneeIds = [],
  }) {
    const conn = await pool.getConnection();
    const taskId = randomUUID();
    try {
      await conn.beginTransaction();

      await conn.query(
        `INSERT INTO calendar_tasks
           (id, board_id, card_id, title, description, task_date, start_time, end_time, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          taskId,
          boardId,
          cardId || null,
          title,
          description || "",
          taskDate,
          startTime,
          endTime,
          createdBy,
        ],
      );

      const uniqueAssignees = [...new Set(assigneeIds.filter(Boolean))];
      for (const uid of uniqueAssignees) {
        await conn.query(
          "INSERT INTO calendar_task_assignees (id, task_id, user_id) VALUES (?, ?, ?)",
          [randomUUID(), taskId, uid],
        );
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return this.getById(taskId);
  },

  async update(
    taskId,
    { cardId, title, description, taskDate, startTime, endTime, assigneeIds },
  ) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const fields = [];
      const params = [];

      if (cardId !== undefined) {
        fields.push("card_id = ?");
        params.push(cardId || null);
      }
      if (title !== undefined) {
        fields.push("title = ?");
        params.push(title);
      }
      if (description !== undefined) {
        fields.push("description = ?");
        params.push(description);
      }
      if (taskDate !== undefined) {
        fields.push("task_date = ?");
        params.push(taskDate);
      }
      if (startTime !== undefined) {
        fields.push("start_time = ?");
        params.push(startTime);
      }
      if (endTime !== undefined) {
        fields.push("end_time = ?");
        params.push(endTime);
      }

      if (fields.length > 0) {
        params.push(taskId);
        await conn.query(
          `UPDATE calendar_tasks SET ${fields.join(", ")} WHERE id = ?`,
          params,
        );
      }

      if (Array.isArray(assigneeIds)) {
        await conn.query(
          "DELETE FROM calendar_task_assignees WHERE task_id = ?",
          [taskId],
        );
        const uniqueAssignees = [...new Set(assigneeIds.filter(Boolean))];
        for (const uid of uniqueAssignees) {
          await conn.query(
            "INSERT INTO calendar_task_assignees (id, task_id, user_id) VALUES (?, ?, ?)",
            [randomUUID(), taskId, uid],
          );
        }
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return this.getById(taskId);
  },

  async remove(taskId) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        "DELETE FROM calendar_task_assignees WHERE task_id = ?",
        [taskId],
      );
      await conn.query("DELETE FROM calendar_tasks WHERE id = ?", [taskId]);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};
