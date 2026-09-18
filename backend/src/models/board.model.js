import { pool } from "../db/connection.js";

export const BoardModel = {
  async getAllByWorkspace(workspaceId) {
    const [rows] = await pool.query(
      "SELECT * FROM boards WHERE workspace_id = ? ORDER BY created_at ASC",
      [workspaceId],
    );
    return rows;
  },

  async create({ workspaceId, name, color }) {
    const [result] = await pool.query(
      "INSERT INTO boards (id, name, workspace_id, color) VALUES (UUID(), ?, ?, ?)",
      [name, workspaceId, color],
    );
    const [rows] = await pool.query(
      "SELECT * FROM boards WHERE workspace_id = ? AND name = ? ORDER BY created_at DESC LIMIT 1",
      [workspaceId, name],
    );
    return rows[0];
  },

  //for all homepage project
  async getAllForUser(userId) {
    const [rows] = await pool.query(
      `SELECT boards.*, workspaces.name AS workspace_name
     FROM boards
     JOIN workspace_members ON boards.workspace_id = workspace_members.workspace_id
     JOIN workspaces ON boards.workspace_id = workspaces.id
     WHERE workspace_members.user_id = ?
     ORDER BY boards.created_at DESC`,
      [userId],
    );
    return rows;
  },

  async update(boardId, name) {
    await pool.query("UPDATE boards SET name = ? WHERE id = ?", [
      name,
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
};
