import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";

const DEFAULT_PREFERENCES = {
  theme: "light",
  notifications: {
    email: true,
    desktop: true,
    sipper_mentions: true,
    weekly_digest: true,
  },
};

function parsePreferences(raw) {
  if (!raw) return DEFAULT_PREFERENCES;
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return {
      theme: parsed?.theme || "light",
      notifications: {
        ...DEFAULT_PREFERENCES.notifications,
        ...(parsed?.notifications || {}),
      },
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function calculateAge(dob) {
  if (!dob || typeof dob !== "string") return null;
  const trimmed = dob.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const [y, m, d] = trimmed.split("-").map(Number);
  if (y < 1900) return null;
  const birth = new Date(y, m - 1, d);
  if (
    Number.isNaN(birth.getTime()) ||
    birth.getFullYear() !== y ||
    birth.getMonth() !== m - 1 ||
    birth.getDate() !== d
  ) {
    return null;
  }
  const today = new Date();
  if (birth > today) return -1;
  let age = today.getFullYear() - y;
  const monthDiff = today.getMonth() - (m - 1);
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < d)) {
    age--;
  }
  return age;
}

export const AuthModel = {
  async findByEmail(email) {
    const [rows] = await pool.query("SELECT * FROM users WHERE LOWER(TRIM(email)) = ? LIMIT 1", [
      String(email || "").trim().toLowerCase(),
    ]);
    return rows[0] || null;
  },

  async findByGoogleId(googleId) {
    if (!googleId) return null;
    const [rows] = await pool.query("SELECT * FROM users WHERE google_id = ? LIMIT 1", [
      googleId,
    ]);
    return rows[0] || null;
  },

  async create({
    name,
    email,
    passwordHash = null,
    dob = null,
    authProvider = "local",
    googleId = null,
    avatarUrl = null,
  }) {
    const id = randomUUID();
    const cleanEmail = String(email || "").trim().toLowerCase();
    await pool.query(
      `INSERT INTO users (id, name, email, password_hash, dob, auth_provider, google_id, avatar_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, cleanEmail, passwordHash, dob || null, authProvider, googleId, avatarUrl],
    );
    return AuthModel.findById(id);
  },

  async linkGoogleAccount(userId, googleId, avatarUrl = null) {
    await pool.query(
      `UPDATE users
       SET google_id = ?,
           avatar_url = COALESCE(avatar_url, ?)
       WHERE id = ?`,
      [googleId, avatarUrl, userId],
    );
    return AuthModel.findById(userId);
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT id, name, email, avatar_url, profession,
            DATE_FORMAT(dob, '%Y-%m-%d') AS dob,
            slack_id, referral_source, onboarding_completed, tours_seen,
            auth_provider,
            (google_id IS NOT NULL) AS has_google,
            (password_hash IS NOT NULL) AS has_password,
            preferences
       FROM users WHERE id = ?`,
      [id],
    );
    if (!rows[0]) return null;
    return {
      ...rows[0],
      has_google: Boolean(rows[0].has_google),
      has_password: Boolean(rows[0].has_password),
      preferences: parsePreferences(rows[0].preferences),
    };
  },

  async completeOnboarding(
    userId,
    { avatarUrl, profession, dob, slackId, referralSource },
  ) {
    await pool.query(
      `UPDATE users
     SET avatar_url = COALESCE(?, avatar_url),
         profession = ?,
         dob = COALESCE(?, dob),
         slack_id = ?,
         referral_source = ?,
         onboarding_completed = TRUE
     WHERE id = ?`,
      [avatarUrl, profession, dob || null, slackId || null, referralSource, userId],
    );
    return AuthModel.findById(userId);
  },

  async updateProfile(userId, { name, avatarUrl, profession, dob, slackId }) {
    await pool.query(
      `UPDATE users
     SET name = ?, avatar_url = COALESCE(?, avatar_url),
         profession = ?, dob = COALESCE(?, dob), slack_id = ?
     WHERE id = ?`,
      [name, avatarUrl, profession, dob || null, slackId || null, userId],
    );
    return AuthModel.findById(userId);
  },

  async updatePreferences(userId, nextPreferences) {
    const user = await AuthModel.findById(userId);
    const merged = {
      theme: nextPreferences?.theme || user?.preferences?.theme || "light",
      notifications: {
        ...DEFAULT_PREFERENCES.notifications,
        ...(user?.preferences?.notifications || {}),
        ...(nextPreferences?.notifications || {}),
      },
    };
    await pool.query("UPDATE users SET preferences = ? WHERE id = ?", [
      JSON.stringify(merged),
      userId,
    ]);
    return AuthModel.findById(userId);
  },

  async updatePassword(userId, passwordHash) {
    await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [
      passwordHash,
      userId,
    ]);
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

  async searchUsers(query, excludeUserId = null) {
    const q = `%${String(query || "").trim()}%`;
    const [rows] = await pool.query(
      `SELECT id, name, email, avatar_url
       FROM users
       WHERE (name LIKE ? OR email LIKE ?)
         AND (? IS NULL OR id != ?)
       ORDER BY name ASC
       LIMIT 25`,
      [q, q, excludeUserId, excludeUserId],
    );
    return rows;
  },
};
