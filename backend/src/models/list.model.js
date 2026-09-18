import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

export const ListModel = {
  async getAllByBoard(boardId) {
    const [rows] = await pool.query(
      "SELECT * FROM lists WHERE board_id = ? ORDER BY position ASC",
      [boardId],
    );
    return rows;
  },

  async create({ boardId, name, position }) {
    const id = randomUUID();
    await pool.query(
      "INSERT INTO lists (id, board_id, name, position) VALUES (?, ?, ?, ?)",
      [id, boardId, name, position],
    );
    return { id, board_id: boardId, name, position };
  },

  async updatePosition(listId, position) {
    await pool.query("UPDATE lists SET position = ? WHERE id = ?", [
      position,
      listId,
    ]);
  },

  async rename(listId, name) {
    await pool.query("UPDATE lists SET name = ? WHERE id = ?", [name, listId]);
  },

  async delete(listId) {
    await pool.query("DELETE FROM lists WHERE id = ?", [listId]);
  },
};