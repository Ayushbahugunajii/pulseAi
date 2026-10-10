import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const LabelModel = {
  async getByCard(cardId) {
    const [rows] = await pool.query(
      "SELECT * FROM card_labels WHERE card_id = ? ORDER BY created_at ASC",
      [cardId]
    );
    return rows;
  },

  async create({ cardId, label, color }) {
    const id = randomUUID();
    await pool.query(
      "INSERT INTO card_labels (id, card_id, label, color) VALUES (?, ?, ?, ?)",
      [id, cardId, label, color || "#F5CB5C"]
    );
    const [rows] = await pool.query("SELECT * FROM card_labels WHERE id = ?", [id]);
    return rows[0];
  },

  async delete(labelId) {
    await pool.query("DELETE FROM card_labels WHERE id = ?", [labelId]);
  },
};