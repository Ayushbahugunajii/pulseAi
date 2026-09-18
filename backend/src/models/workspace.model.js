import { pool } from "../db/connection.js";

export const WorkspaceModel = {
  async create({ name }) {
    await pool.query("INSERT INTO workspaces (id, name) VALUES (UUID(), ?)", [
      name,
    ]);
    const [rows] = await pool.query(
      "SELECT * FROM workspaces WHERE name = ? ORDER BY created_at DESC LIMIT 1",
      [name],
    );
    return rows[0];
  },

  async addMember({ workspaceId, userId, role }) {
    await pool.query(
      "INSERT INTO workspace_members (id, workspace_id, user_id, role) VALUES (UUID(), ?, ?, ?)",
      [workspaceId, userId, role],
    );
  },

  async getForUser(userId) {
    const [rows] = await pool.query(
      `SELECT workspaces.* FROM workspaces
     JOIN workspace_members ON workspaces.id = workspace_members.workspace_id
     WHERE workspace_members.user_id = ?
     LIMIT 1`,
      [userId],
    );
    return rows[0] || null;
  },
};
