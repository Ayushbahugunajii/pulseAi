import { pool } from "../db/connection.js";

export const AuthModel = {
  async findByEmail(email) {
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    return rows[0] || null;
  },

  async create({ name, email, passwordHash }) {
    await pool.query(
      "INSERT INTO users (id, name, email, password_hash) VALUES (UUID(), ?, ?, ?)",
      [name, email, passwordHash],
    );
    const [rows] = await pool.query(
      "SELECT id, name, email FROM users WHERE email = ?",
      [email],
    );
    return rows[0];
  },
  async findById(id) {
    const [rows] = await pool.query(
      "SELECT id, name, email, avatar_url FROM users WHERE id = ?",
      [id],
    );
    return rows[0] || null;
  },
};
