import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AuthModel } from "../models/auth.model.js";
import { WorkspaceModel } from "../models/workspace.model.js";
import { pool } from "../db/connection.js";
export const AuthController = {
  async signup(req, res) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res
          .status(400)
          .json({ error: "Name, email and password are required" });
      }

      const existing = await AuthModel.findByEmail(email);
      if (existing) {
        return res
          .status(409)
          .json({ error: "An account with this email already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await AuthModel.create({ name, email, passwordHash });
      const publicUser = await AuthModel.findById(user.id);
      const workspace = await WorkspaceModel.create({
        name: `${name}'s Workspace`,
      });
      await WorkspaceModel.addMember({
        workspaceId: workspace.id,
        userId: user.id,
        role: "owner",
      });

      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" },
      );

      res.status(201).json({
        token,
        user: publicUser,
        workspace,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res
          .status(400)
          .json({ error: "Email and password are required" });
      }

      const user = await AuthModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" },
      );

      const workspace = await WorkspaceModel.getForUser(user.id);
      const publicUser = await AuthModel.findById(user.id);
      res.json({
        token,
        user: publicUser,
        workspace,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async me(req, res) {
    try {
      const user = await AuthModel.findById(req.userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      const workspace = await WorkspaceModel.getForUser(user.id);
      res.json({ user, workspace });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async uploadAvatar(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      const url = `/uploads/avatars/${req.file.filename}`;
      res.json({ url });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async completeOnboarding(req, res) {
    try {
      const userId = req.userId;
      const { avatar_url, profession, dob, slack_id, referral_source } =
        req.body;

      if (!avatar_url || !profession || !dob || !slack_id || !referral_source) {
        return res
          .status(400)
          .json({ error: "All onboarding fields are required" });
      }

      await pool.query(
        `UPDATE users
            SET avatar_url = ?, profession = ?, dob = ?, slack_id = ?,
                referral_source = ?, has_completed_onboarding = TRUE
          WHERE id = ?`,
        [avatar_url, profession, dob, slack_id, referral_source, userId],
      );

      const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [
        userId,
      ]);
      const { password_hash, ...user } = rows[0];
      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async completeOnboarding(req, res) {
    try {
      const { avatar_url, profession, dob, slack_id, referral_source } =
        req.body;

      const PROFESSIONS = [
        "student",
        "working_professional",
        "freelancer",
        "business_owner",
        "other",
      ];
      const SOURCES = [
        "instagram",
        "linkedin",
        "youtube",
        "twitter",
        "friend",
        "google",
        "email",
        "other",
      ];

      if (!PROFESSIONS.includes(profession)) {
        return res
          .status(400)
          .json({ error: "Please choose a valid profession" });
      }
      if (!dob || isNaN(Date.parse(dob)) || new Date(dob) > new Date()) {
        return res
          .status(400)
          .json({ error: "Please enter a valid date of birth" });
      }
      if (!SOURCES.includes(referral_source)) {
        return res
          .status(400)
          .json({ error: "Please tell us how you heard about Pulse" });
      }
      if (slack_id && slack_id.length > 50) {
        return res.status(400).json({ error: "Slack ID is too long" });
      }

      const avatarUrl =
        typeof avatar_url === "string" &&
        (avatar_url.startsWith("data:image/") || avatar_url.startsWith("http"))
          ? avatar_url
          : null;

      const user = await AuthModel.completeOnboarding(req.userId, {
        avatarUrl,
        profession,
        dob,
        slackId: slack_id,
        referralSource: referral_source,
      });

      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async updateProfile(req, res) {
    try {
      const { name, avatar_url, profession, dob, slack_id } = req.body;

      const PROFESSIONS = [
        "student",
        "working_professional",
        "freelancer",
        "business_owner",
        "other",
      ];

      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Name is required" });
      }
      if (name.trim().length > 100) {
        return res.status(400).json({ error: "Name is too long" });
      }
      if (profession && !PROFESSIONS.includes(profession)) {
        return res
          .status(400)
          .json({ error: "Please choose a valid profession" });
      }
      if (dob && (isNaN(Date.parse(dob)) || new Date(dob) > new Date())) {
        return res
          .status(400)
          .json({ error: "Please enter a valid date of birth" });
      }
      if (slack_id && slack_id.length > 50) {
        return res.status(400).json({ error: "Slack ID is too long" });
      }

      const avatarUrl =
        typeof avatar_url === "string" &&
        (avatar_url.startsWith("data:image/") || avatar_url.startsWith("http"))
          ? avatar_url
          : null;

      const user = await AuthModel.updateProfile(req.userId, {
        name: name.trim(),
        avatarUrl,
        profession: profession || null,
        dob: dob || null,
        slackId: slack_id,
      });

      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async markTourSeen(req, res) {
    try {
      const { tour } = req.body;
      if (!["home", "board"].includes(tour)) {
        return res.status(400).json({ error: "Unknown tour" });
      }
      const user = await AuthModel.markTourSeen(req.userId, tour);
      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async resetTours(req, res) {
    try {
      const user = await AuthModel.resetTours(req.userId);
      res.json({ user });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
