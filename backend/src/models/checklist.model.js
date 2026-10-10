import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const ChecklistModel = {
  async getByCard(cardId) {
    const [rows] = await pool.query(
      "SELECT * FROM checklist_items WHERE card_id = ? ORDER BY position ASC, created_at ASC",
      [cardId],
    );
    return rows;
  },

  async create({ cardId, text, position }) {
    const id = randomUUID();
    await pool.query(
      "INSERT INTO checklist_items (id, card_id, text, position) VALUES (?, ?, ?, ?)",
      [id, cardId, text, position ?? 0],
    );
    const [rows] = await pool.query(
      "SELECT * FROM checklist_items WHERE id = ?",
      [id],
    );
    return rows[0];
  },

  async toggle(itemId, isDone) {
    await pool.query("UPDATE checklist_items SET is_done = ? WHERE id = ?", [
      isDone,
      itemId,
    ]);
    const [rows] = await pool.query(
      "SELECT * FROM checklist_items WHERE id = ?",
      [itemId],
    );
    return rows[0];
  },

  async delete(itemId) {
    await pool.query("DELETE FROM checklist_items WHERE id = ?", [itemId]);
  },
};
