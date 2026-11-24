import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";
import { toTitleCase } from "../utils/text.js";

export const ListModel = {
  async getAllByBoard(boardId) {
    const [rows] = await pool.query(
      "SELECT * FROM lists WHERE board_id = ? ORDER BY position ASC",
      [boardId],
    );
    return rows;
  },

  async create({ boardId, name, position }) {
    const titleCasedName = toTitleCase(name);
    const id = randomUUID();
    await pool.query(
      "INSERT INTO lists (id, board_id, name, position) VALUES (?, ?, ?, ?)",
      [id, boardId, titleCasedName, position],
    );
    return { id, board_id: boardId, name: titleCasedName, position };
  },

  async updatePosition(listId, position) {
    await pool.query("UPDATE lists SET position = ? WHERE id = ?", [
      position,
      listId,
    ]);
  },

  async rename(listId, name) {
    const titleCasedName = toTitleCase(name);
    await pool.query("UPDATE lists SET name = ? WHERE id = ?", [
      titleCasedName,
      listId,
    ]);
  },

  async delete(listId) {
    await pool.query("DELETE FROM lists WHERE id = ?", [listId]);
  },
};
