import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const AssigneeModel = {
  async getByCard(cardId) {
    const [rows] = await pool.query(
      `SELECT users.id, users.name, users.email, users.avatar_url
       FROM card_members
       JOIN users ON card_members.user_id = users.id
       WHERE card_members.card_id = ?`,
      [cardId],
    );
    return rows;
  },

  async add({ cardId, userId }) {
    const [existing] = await pool.query(
      "SELECT id FROM card_members WHERE card_id = ? AND user_id = ?",
      [cardId, userId],
    );
    if (existing.length === 0) {
      const id = randomUUID();
      await pool.query(
        "INSERT INTO card_members (id, card_id, user_id) VALUES (?, ?, ?)",
        [id, cardId, userId],
      );
    }
    const [rows] = await pool.query(
      "SELECT id, name, email, avatar_url FROM users WHERE id = ?",
      [userId],
    );
    return rows[0];
  },

  async remove({ cardId, userId }) {
    await pool.query(
      "DELETE FROM card_members WHERE card_id = ? AND user_id = ?",
      [cardId, userId],
    );
  },
};
