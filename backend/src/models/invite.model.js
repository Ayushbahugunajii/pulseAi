import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const InviteModel = {
  async create({ workspaceId, boardId, invitedBy, inviteeUserId }) {
    const id = randomUUID();
    await pool.query(
      "INSERT INTO invites (id, workspace_id, board_id, invited_by, invited_user_id, status) VALUES (?, ?, ?, ?, ?, 'pending')",
      [id, workspaceId, boardId || null, invitedBy, inviteeUserId],
    );
    const [rows] = await pool.query("SELECT * FROM invites WHERE id = ?", [id]);
    return rows[0];
  },

  async getById(id) {
    const [rows] = await pool.query("SELECT * FROM invites WHERE id = ?", [id]);
    return rows[0];
  },

  async updateStatus(id, status) {
    await pool.query("UPDATE invites SET status = ? WHERE id = ?", [
      status,
      id,
    ]);
  },
};
