import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AuthModel } from "../models/auth.model.js";
import { WorkspaceModel } from "../models/workspace.model.js";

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
        user: { id: user.id, name: user.name, email: user.email },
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
      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar_url: user.avatar_url,
        },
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
};
