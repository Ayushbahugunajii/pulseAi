import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AuthModel, calculateAge } from "../models/auth.model.js";
import { WorkspaceModel } from "../models/workspace.model.js";
import { PlanService } from "../services/plan.service.js";
import { GoogleAuthService } from "../services/googleAuth.service.js";
import { EmailVerifyService } from "../services/emailVerify.service.js";
import { pool } from "../db/connection.js";

function issueJwt(user) {
  return jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
}

export const AuthController = {
  async config(req, res) {
    res.json({
      googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || null,
    });
  },

  async signup(req, res) {
    try {
      const { name, email, password, dob } = req.body;
      if (!name || !email || !password) {
        return res
          .status(400)
          .json({ error: "Name, email and password are required" });
      }
      if (String(password).length < 6) {
        return res
          .status(400)
          .json({ error: "Password must be at least 6 characters" });
      }

      // Optional during initial signup (collected & enforced in step-by-step onboarding);
      // if provided upfront, still enforce minimum age 10.
      let normalizedDob = null;
      if (dob) {
        const age = calculateAge(dob);
        if (age === null || age < 0) {
          return res
            .status(400)
            .json({ error: "Please enter a valid date of birth" });
        }
        if (age < 10) {
          return res.status(400).json({
            error: "You must be at least 10 years old to create a Pulse AI account.",
          });
        }
        normalizedDob = dob;
      }

      let cleanEmail;
      try {
        cleanEmail = await EmailVerifyService.verifyDeliverableEmail(email);
      } catch (emailErr) {
        return res.status(emailErr.status || 400).json({ error: emailErr.message });
      }
      const existing = await AuthModel.findByEmail(cleanEmail);
      if (existing) {
        return res
          .status(409)
          .json({ error: "An account with this email already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await AuthModel.create({
        name: String(name).trim(),
        email: cleanEmail,
        passwordHash,
        dob: normalizedDob,
        authProvider: "local",
      });
      const workspace = await WorkspaceModel.create({
        name: `${String(name).trim()}'s Workspace`,
      });
      await WorkspaceModel.addMember({
        workspaceId: workspace.id,
        userId: user.id,
        role: "owner",
      });

      const token = issueJwt(user);
      const plan = await PlanService.getPlanDetails(workspace.id, user.id);

      res.status(201).json({
        token,
        user,
        workspace,
        plan,
      });
    } catch (err) {
      console.error("Login error:", err);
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
      if (!user.password_hash) {
        return res.status(401).json({
          error: "This account uses Google Sign-In. Please continue with Google.",
        });
      }

      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = issueJwt(user);
      const workspace = await WorkspaceModel.getForUser(user.id);
      const publicUser = await AuthModel.findById(user.id);
      const plan = await PlanService.getPlanDetails(workspace?.id, user.id);

      res.json({
        token,
        user: publicUser,
        workspace,
        plan,
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ error: err.message });
    }
  },

  async googleAuth(req, res) {
    try {
      const { credential, accessToken, dob, pendingToken } = req.body;

      let googleProfile = null;
      if (pendingToken) {
        googleProfile = GoogleAuthService.verifyPendingDobToken(pendingToken);
      } else if (credential) {
        googleProfile = await GoogleAuthService.verifyIdToken(credential);
      } else if (accessToken) {
        googleProfile = await GoogleAuthService.verifyAccessToken(accessToken);
      } else {
        return res.status(401).json({
          error:
            "Verified Google OAuth token is required. Manual email addresses are not accepted.",
        });
      }

      // Check existing account by verified googleId or verified email
      let existingUser =
        (await AuthModel.findByGoogleId(googleProfile.googleId)) ||
        (await AuthModel.findByEmail(googleProfile.email));

      if (existingUser) {
        if (!existingUser.google_id) {
          await AuthModel.linkGoogleAccount(
            existingUser.id,
            googleProfile.googleId,
            googleProfile.avatarUrl,
          );
        }
        let workspace = await WorkspaceModel.getForUser(existingUser.id);
        if (!workspace) {
          workspace = await WorkspaceModel.create({
            name: `${existingUser.name || "My"}'s Workspace`,
          });
          await WorkspaceModel.addMember({
            workspaceId: workspace.id,
            userId: existingUser.id,
            role: "owner",
          });
        }
        const publicUser = await AuthModel.findById(existingUser.id);
        const plan = await PlanService.getPlanDetails(workspace?.id, existingUser.id);
        const token = issueJwt(publicUser);

        return res.json({
          token,
          user: publicUser,
          workspace,
          plan,
        });
      }

      // Optional if supplied; otherwise collected & validated (age >= 10) in step-by-step onboarding
      let normalizedDob = null;
      if (dob) {
        const age = calculateAge(dob);
        if (age === null || age < 0) {
          return res
            .status(400)
            .json({ error: "Please enter a valid date of birth" });
        }
        if (age < 10) {
          return res.status(400).json({
            error: "You must be at least 10 years old to create a Pulse AI account.",
          });
        }
        normalizedDob = dob;
      }

      const createdUser = await AuthModel.create({
        name: googleProfile.name,
        email: googleProfile.email,
        passwordHash: null,
        dob: normalizedDob,
        authProvider: "google",
        googleId: googleProfile.googleId,
        avatarUrl: googleProfile.avatarUrl,
      });

      const workspace = await WorkspaceModel.create({
        name: `${createdUser.name}'s Workspace`,
      });
      await WorkspaceModel.addMember({
        workspaceId: workspace.id,
        userId: createdUser.id,
        role: "owner",
      });

      const token = issueJwt(createdUser);
      const plan = await PlanService.getPlanDetails(workspace.id, createdUser.id);

      return res.status(201).json({
        token,
        user: createdUser,
        workspace,
        plan,
      });
    } catch (err) {
      return res.status(err.status || 401).json({ error: err.message });
    }
  },

  async me(req, res) {
    try {
      const user = await AuthModel.findById(req.userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      const workspace = await WorkspaceModel.getForUser(user.id);
      const plan = await PlanService.getPlanDetails(workspace?.id, user.id);
      res.json({ user, workspace, plan });
    } catch (err) {
      console.error("Login error:", err);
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
      console.error("Login error:", err);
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

      const existing = await AuthModel.findById(req.userId);
      const effectiveDob = dob || existing?.dob;
      if (!effectiveDob) {
        return res
          .status(400)
          .json({ error: "Please enter a valid date of birth" });
      }
      if (dob) {
        const age = calculateAge(dob);
        if (age === null || age < 0) {
          return res
            .status(400)
            .json({ error: "Please enter a valid date of birth" });
        }
        if (age < 10) {
          return res.status(400).json({
            error: "You must be at least 10 years old to use Pulse AI.",
          });
        }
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
        dob: dob || null,
        slackId: slack_id,
        referralSource: referral_source,
      });

      res.json({ user });
    } catch (err) {
      console.error("Login error:", err);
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
      if (dob) {
        const age = calculateAge(dob);
        if (age === null || age < 0) {
          return res
            .status(400)
            .json({ error: "Please enter a valid date of birth" });
        }
        if (age < 10) {
          return res.status(400).json({
            error: "Minimum age requirement is 10 years old.",
          });
        }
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
      console.error("Login error:", err);
      res.status(500).json({ error: err.message });
    }
  },

  async updatePreferences(req, res) {
    try {
      const { theme, notifications } = req.body;
      const ALLOWED_THEMES = ["light", "slate", "dark"];
      if (theme && !ALLOWED_THEMES.includes(theme)) {
        return res.status(400).json({ error: "Invalid theme preference" });
      }
      const user = await AuthModel.updatePreferences(req.userId, {
        theme,
        notifications,
      });
      res.json({ user });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ error: err.message });
    }
  },

  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!newPassword || String(newPassword).length < 6) {
        return res
          .status(400)
          .json({ error: "New password must be at least 6 characters" });
      }

      const [rows] = await pool.query(
        "SELECT id, password_hash FROM users WHERE id = ? LIMIT 1",
        [req.userId],
      );
      const rawUser = rows[0];
      if (!rawUser) {
        return res.status(404).json({ error: "User not found" });
      }

      if (rawUser.password_hash) {
        if (!currentPassword) {
          return res
            .status(400)
            .json({ error: "Current password is required" });
        }
        const ok = await bcrypt.compare(currentPassword, rawUser.password_hash);
        if (!ok) {
          return res
            .status(401)
            .json({ error: "Current password is incorrect" });
        }
      }

      const newHash = await bcrypt.hash(newPassword, 10);
      const user = await AuthModel.updatePassword(req.userId, newHash);
      res.json({ message: "Password updated successfully", user });
    } catch (err) {
      console.error("Login error:", err);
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
      console.error("Login error:", err);
      res.status(500).json({ error: err.message });
    }
  },

  async resetTours(req, res) {
    try {
      const user = await AuthModel.resetTours(req.userId);
      res.json({ user });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ error: err.message });
    }
  },
};
