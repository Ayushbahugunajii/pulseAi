import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const CardModel = {
  async getByList(listId) {
    const [rows] = await pool.query(
      "SELECT * FROM cards WHERE list_id = ? ORDER BY position ASC",
      [listId],
    );
    return rows;
  },

  async getById(cardId) {
    const [rows] = await pool.query("SELECT * FROM cards WHERE id = ?", [
      cardId,
    ]);
    return rows[0];
  },

  async create({ listId, title, description, position, createdBy }) {
    const id = randomUUID();
    await pool.query(
      "INSERT INTO cards (id, list_id, title, description, position, created_by) VALUES (?, ?, ?, ?, ?, ?)",
      [id, listId, title, description || "", position, createdBy],
    );
    return {
      id,
      list_id: listId,
      title,
      description: description || "",
      position,
      due_date: null,
    };
  },

  async updateDetails(cardId, { title, description, dueDate }) {
    await pool.query(
      "UPDATE cards SET title = ?, description = ?, due_date = ? WHERE id = ?",
      [title, description, dueDate, cardId],
    );
  },

  async updatePosition(cardId, newListId, newPosition) {
    await pool.query(
      "UPDATE cards SET list_id = ?, position = ? WHERE id = ?",
      [newListId, newPosition, cardId],
    );
  },

  async delete(cardId) {
    await pool.query("DELETE FROM cards WHERE id = ?", [cardId]);
  },
};