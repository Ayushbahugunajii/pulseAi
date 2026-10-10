import { InviteModel } from "../models/invite.model.js";
import { NotificationModel } from "../models/notification.model.js";
import { WorkspaceModel } from "../models/workspace.model.js";
import { BoardModel } from "../models/board.model.js";
import { AuthModel } from "../models/auth.model.js";

export const InviteController = {
  async send(req, res) {
    try {
      const { workspaceId, boardId, inviteeUserId } = req.body;
      const inviterId = req.userId;
      if (!workspaceId || !inviteeUserId) {
        return res
          .status(400)
          .json({ error: "workspaceId and inviteeUserId are required" });
      }

      const invite = await InviteModel.create({
        workspaceId,
        boardId,
        invitedBy: inviterId,
        inviteeUserId,
      });
      const inviter = await AuthModel.findById(inviterId);

      let contextName;
      if (boardId) {
        const board = await BoardModel.getById(boardId);
        contextName = board?.name || "a board";
      } else {
        const workspace = await WorkspaceModel.getById(workspaceId);
        contextName = workspace?.name || "the workspace";
      }

      const notification = await NotificationModel.create({
        userId: inviteeUserId,
        type: "invite",
        message: `${inviter.name} invited you to ${contextName} (${inviter.email})`,
        inviteId: invite.id,
      });

      res.status(201).json({ invite, notification });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async accept(req, res) {
    try {
      const inviteId = req.params.inviteId;
      const userId = req.userId;

      const invite = await InviteModel.getById(inviteId);
      if (!invite) return res.status(404).json({ error: "Invite not found" });
      if (invite.invited_user_id !== userId) {
        return res.status(403).json({ error: "This invite isn't for you" });
      }

      await InviteModel.updateStatus(inviteId, "accepted");

      if (invite.board_id) {
        await BoardModel.addMember({
          boardId: invite.board_id,
          userId,
          role: "member",
        });
      } else {
        await WorkspaceModel.addMember({
          workspaceId: invite.workspace_id,
          userId,
          role: "member",
        });
      }

      const accepter = await AuthModel.findById(userId);
      await NotificationModel.create({
        userId: invite.invited_by,
        type: "invite_accepted",
        message: `${accepter.name} accepted your invite (${accepter.email})`,
        inviteId: invite.id,
      });

      res.json({ message: "Invite accepted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async reject(req, res) {
    
  },
};
