import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const NotificationModel = {
  async getByUser(userId) {
    const [rows] = await pool.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    // Also include Sipper group/channel invites for this user so they appear in notifications seamlessly
    try {
      const [groupInvites] = await pool.query(
        `SELECT sci.id, sci.channel_id, sci.status, sci.created_at,
                c.name AS channel_name, u.name AS inviter_name, u.email AS inviter_email
         FROM slack_channel_invites sci
         JOIN slack_channels c ON c.id = sci.channel_id
         JOIN users u ON u.id = sci.invited_by
         WHERE sci.invited_user_id = ?
         ORDER BY sci.created_at DESC
         LIMIT 20`,
        [userId]
      );

      const mapped = groupInvites.map((gi) => ({
        id: `ch-inv-${gi.id}`,
        user_id: userId,
        type: "channel_invite",
        channel_invite_id: gi.id,
        channel_id: gi.channel_id,
        channel_name: gi.channel_name,
        message: `${gi.inviter_name} invited you to Sipper group "${gi.channel_name}" (${gi.inviter_email})`,
        is_read: gi.status !== "pending",
        status: gi.status,
        created_at: gi.created_at,
      }));

      const combined = [...rows, ...mapped].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );
      return combined;
    } catch {
      return rows;
    }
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
