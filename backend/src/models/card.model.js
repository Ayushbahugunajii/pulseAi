import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";
import { toTitleCase } from "../utils/text.js";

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
    const titleCasedTitle = toTitleCase(title);
    await pool.query(
      "INSERT INTO cards (id, list_id, title, description, position, created_by) VALUES (?, ?, ?, ?, ?, ?)",
      [id, listId, titleCasedTitle, description || "", position, createdBy],
    );
    return {
      id,
      list_id: listId,
      title: titleCasedTitle,
      description: description || "",
      position,
      due_date: null,
    };
  },

  async updateDetails(cardId, { title, description, dueDate }) {
    const existing = await this.getById(cardId);
    const newTitle =
      title !== undefined ? toTitleCase(title) : existing?.title;
    const newDesc =
      description !== undefined ? description : existing?.description;
    const newDue = dueDate !== undefined ? dueDate : existing?.due_date;

    await pool.query(
      "UPDATE cards SET title = ?, description = ?, due_date = ? WHERE id = ?",
      [newTitle, newDesc, newDue || null, cardId],
    );
    const [rows] = await pool.query("SELECT * FROM cards WHERE id = ?", [
      cardId,
    ]);
    return rows[0];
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

  async updateTime(cardId, minutes) {
    await pool.query("UPDATE cards SET time_logged_minutes = ? WHERE id = ?", [
      minutes,
      cardId,
    ]);
    const [rows] = await pool.query("SELECT * FROM cards WHERE id = ?", [
      cardId,
    ]);
    return rows[0];
  },

  async toggleComplete(cardId, isCompleted) {
    await pool.query(
      "UPDATE cards SET is_completed = ?, completed_at = ? WHERE id = ?",
      [isCompleted, isCompleted ? new Date() : null, cardId],
    );
    const [rows] = await pool.query("SELECT * FROM cards WHERE id = ?", [
      cardId,
    ]);
    return rows[0];
  },
};
