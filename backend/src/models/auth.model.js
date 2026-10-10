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
      `SELECT id, name, email, avatar_url, profession,
            DATE_FORMAT(dob, '%Y-%m-%d') AS dob,
            slack_id, referral_source, onboarding_completed, tours_seen
     FROM users WHERE id = ?`,
      [id],
    );
    return rows[0] || null;
  },
  async completeOnboarding(
    userId,
    { avatarUrl, profession, dob, slackId, referralSource },
  ) {
    await pool.query(
      `UPDATE users
     SET avatar_url = COALESCE(?, avatar_url),
         profession = ?, dob = ?, slack_id = ?, referral_source = ?,
         onboarding_completed = TRUE
     WHERE id = ?`,
      [avatarUrl, profession, dob, slackId || null, referralSource, userId],
    );
    return AuthModel.findById(userId);
  },
  async updateProfile(userId, { name, avatarUrl, profession, dob, slackId }) {
    await pool.query(
      `UPDATE users
     SET name = ?, avatar_url = COALESCE(?, avatar_url),
         profession = ?, dob = ?, slack_id = ?
     WHERE id = ?`,
      [name, avatarUrl, profession, dob || null, slackId || null, userId],
    );
    return AuthModel.findById(userId);
  },
  async markTourSeen(userId, tourId) {
    const [rows] = await pool.query(
      "SELECT tours_seen FROM users WHERE id = ?",
      [userId],
    );
    const seen = (rows[0]?.tours_seen || "").split(",").filter(Boolean);
    if (!seen.includes(tourId)) seen.push(tourId);
    await pool.query("UPDATE users SET tours_seen = ? WHERE id = ?", [
      seen.join(","),
      userId,
    ]);
    return AuthModel.findById(userId);
  },

  async resetTours(userId) {
    await pool.query("UPDATE users SET tours_seen = '' WHERE id = ?", [userId]);
    return AuthModel.findById(userId);
  },
};
