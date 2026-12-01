import { AuthModel } from "../models/auth.model.js";

export const UserController = {
  async searchByEmail(req, res) {
    try {
      const { email } = req.query;
      if (!email) return res.status(400).json({ error: "Email is required" });

      const user = await AuthModel.findByEmail(email);
      if (!user)
        return res.status(404).json({ error: "No user found with this email" });

      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        avatar_url: user.avatar_url,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async searchAll(req, res) {
    try {
      const q = String(req.query.q || "").trim();
      if (!q) return res.json([]);

      const users = await AuthModel.searchUsers(q, req.userId || null);
      res.json(users);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
