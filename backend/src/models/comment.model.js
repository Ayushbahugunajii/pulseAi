import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const CommentModel = {
  async getByCard(cardId) {
    const [rows] = await pool.query(
      `SELECT c.*, u.name AS user_name
         FROM comments c
         JOIN users u ON u.id = c.user_id
        WHERE c.card_id = ?
        ORDER BY c.created_at ASC`,
      [cardId],
    );
    return rows;
  },

  async create({ cardId, userId, text }) {
    const id = randomUUID();
    await pool.query(
      "INSERT INTO comments (id, card_id, user_id, text) VALUES (?, ?, ?, ?)",
      [id, cardId, userId, text],
    );
    const [rows] = await pool.query(
      `SELECT c.*, u.name AS user_name
         FROM comments c
         JOIN users u ON u.id = c.user_id
        WHERE c.id = ?`,
      [id],
    );
    return rows[0];
  },

  async delete(commentId) {
    await pool.query("DELETE FROM comments WHERE id = ?", [commentId]);
  },
};
