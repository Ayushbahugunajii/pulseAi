import { NotificationModel } from "../models/notification.model.js";
import { InviteModel } from "../models/invite.model.js";
import { AuthModel } from "../models/auth.model.js";
import { WorkspaceModel } from "../models/workspace.model.js";

export const NotificationController = {
  async list(req, res) {
    try {
      const notifications = await NotificationModel.getByUser(req.userId);
      res.json(notifications);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async markRead(req, res) {
    try {
      await NotificationModel.markRead(req.params.id);
      res.json({ id: req.params.id, read: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async markAllRead(req, res) {
    try {
      await NotificationModel.markAllRead(req.userId);
      res.json({ message: "All notifications marked read" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // Used to fill the accept/reject popup with who invited + which workspace
  async getInviteDetail(req, res) {
    try {
      const invite = await InviteModel.getById(req.params.inviteId);
      if (!invite) return res.status(404).json({ error: "Invite not found" });
      const sender = await AuthModel.findById(invite.invited_by);
      const workspace = await WorkspaceModel.getById(invite.workspace_id);
      res.json({
        invite,
        sender: { name: sender.name, email: sender.email },
        workspace: { name: workspace.name },
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
