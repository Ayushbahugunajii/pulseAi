import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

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
    const [existing] = await pool.query(
      "SELECT id FROM workspace_members WHERE workspace_id = ? AND user_id = ?",
      [workspaceId, userId],
    );
    if (existing.length > 0) return; // already a member, skip

    const id = randomUUID();
    await pool.query(
      "INSERT INTO workspace_members (id, workspace_id, user_id, role) VALUES (?, ?, ?, ?)",
      [id, workspaceId, userId, role],
    );
  },

  async getForUser(userId) {
    if (!userId) return null;
    const [rows] = await pool.query(
      `SELECT workspaces.* FROM workspaces
     JOIN workspace_members ON workspaces.id = workspace_members.workspace_id
     WHERE workspace_members.user_id = ?
     LIMIT 1`,
      [userId],
    );
    if (rows[0]) return rows[0];

    // Self-healing fallback: If an existing user has no workspace membership, create one for them
    const [userRows] = await pool.query("SELECT name FROM users WHERE id = ?", [userId]);
    if (userRows.length > 0) {
      const userName = (userRows[0].name || "My").trim();
      const ws = await this.create({ name: `${userName}'s Workspace` });
      await this.addMember({ workspaceId: ws.id, userId, role: "owner" });
      return ws;
    }

    return null;
  },

  async getMembers(workspaceId) {
    const [rows] = await pool.query(
      `SELECT users.id, users.name, users.email, users.avatar_url
     FROM workspace_members
     JOIN users ON workspace_members.user_id = users.id
     WHERE workspace_members.workspace_id = ?`,
      [workspaceId],
    );
    return rows;
  },

  async getById(workspaceId) {
    const [rows] = await pool.query("SELECT * FROM workspaces WHERE id = ?", [
      workspaceId,
    ]);
    return rows[0];
  },

  async isMember(workspaceId, userId) {
    const [rows] = await pool.query(
      "SELECT id FROM workspace_members WHERE workspace_id = ? AND user_id = ? LIMIT 1",
      [workspaceId, userId],
    );
    return rows.length > 0;
  },
};
