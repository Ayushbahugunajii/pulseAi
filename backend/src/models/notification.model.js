import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const NotificationModel = {
  async getByUser(userId) {
    const [rows] = await pool.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    return rows;
  },

  async create({ userId, type, message, inviteId }) {
    const id = randomUUID();
    await pool.query(
      "INSERT INTO notifications (id, user_id, type, invite_id, message) VALUES (?, ?, ?, ?, ?)",
      [id, userId, type, inviteId || null, message]
    );
    const [rows] = await pool.query("SELECT * FROM notifications WHERE id = ?", [id]);
    return rows[0];
  },

  async markRead(id) {
    await pool.query("UPDATE notifications SET is_read = TRUE WHERE id = ?", [id]);
  },

  async markAllRead(userId) {
    await pool.query("UPDATE notifications SET is_read = TRUE WHERE user_id = ?", [userId]);
  },
};