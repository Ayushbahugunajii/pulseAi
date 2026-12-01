import { SlackModel } from "../models/slack.model.js";
import { BoardModel } from "../models/board.model.js";
import { WorkspaceModel } from "../models/workspace.model.js";
import { PlanService } from "../services/plan.service.js";
import { pool } from "../db/connection.js";
import { getIO } from "../socket/index.js";

function handleError(res, err, label) {
  console.error(`${label} error:`, err);
  return res.status(err.status || 500).json({
    error: err.message,
    code: err.code,
    feature: err.feature,
    limit: err.limit,
  });
}

export const SlackController = {
  // Get channels, groups & DMs for authenticated user
  async getChannels(req, res) {
    try {
      const { workspaceId } = req.params;
      const userId = req.userId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const channels = await SlackModel.getChannelsForUser(workspaceId, userId);
      res.json(channels);
    } catch (err) {
      handleError(res, err, "SlackController.getChannels");
    }
  },

  // Create manual channel/group (Free & Premium; members only join upon accepting invite)
  async createChannel(req, res) {
    try {
      const { workspaceId, name, topic, description, type, memberIds, inviteeIds } = req.body;
      const createdBy = req.userId;
      if (!workspaceId || !name || !String(name).trim()) {
        return res.status(400).json({ error: "workspaceId and name are required" });
      }

      const channelType = ["group", "private", "public"].includes(type) ? type : "group";
      const invites = Array.isArray(inviteeIds)
        ? inviteeIds
        : Array.isArray(memberIds)
        ? memberIds
        : [];

      const channel = await SlackModel.createChannel({
        workspaceId,
        name: String(name).trim(),
        topic,
        description,
        type: channelType,
        createdBy,
        inviteeIds: invites,
      });

      const io = getIO();
      if (io) {
        io.to(`user:${createdBy}`).emit("channel:created", channel);
        for (const uid of invites) {
          if (uid && uid !== createdBy) {
            io.to(`user:${uid}`).emit("channel:invite", {
              channelId: channel.id,
              channelName: channel.name,
              invitedBy: createdBy,
            });
          }
        }
      }

      res.status(201).json(channel);
    } catch (err) {
      handleError(res, err, "SlackController.createChannel");
    }
  },

  // Create channel linked to a board (Free for all users; auto-syncs board members if Premium auto-sync is active)
  async createBoardChannel(req, res) {
    try {
      const { boardId } = req.body;
      const userId = req.userId;
      if (!boardId) {
        return res.status(400).json({ error: "boardId is required" });
      }

      const board = await BoardModel.getById(boardId);
      if (!board) {
        return res.status(404).json({ error: "Board not found" });
      }

      // Authorization check: user must be a workspace member or board member
      const isWsMember = await WorkspaceModel.isMember(board.workspace_id, userId);
      let hasAccess = isWsMember;
      if (!hasAccess) {
        const [bm] = await pool.query(
          "SELECT id FROM board_members WHERE board_id = ? AND user_id = ? LIMIT 1",
          [boardId, userId]
        );
        hasAccess = bm.length > 0;
      }
      if (!hasAccess) {
        return res.status(403).json({ error: "You do not have access to this board" });
      }

      const { channel, syncedUserIds } = await SlackModel.createBoardChannel({
        boardId: board.id,
        workspaceId: board.workspace_id,
        name: board.name,
        createdBy: userId,
      });

      const io = getIO();
      if (io) {
        for (const uid of syncedUserIds) {
          io.to(`user:${uid}`).emit("channel:created", channel);
        }
      }

      res.status(201).json(channel);
    } catch (err) {
      handleError(res, err, "SlackController.createBoardChannel");
    }
  },

  // Premium: Enable or disable Automatic Board Member Synchronization
  async toggleAutoSync(req, res) {
    try {
      const { workspaceId, enabled = true } = req.body;
      const userId = req.userId;
      if (!workspaceId) {
        return res.status(400).json({ error: "workspaceId is required" });
      }

      if (!(await WorkspaceModel.isMember(workspaceId, userId))) {
        return res.status(403).json({ error: "You are not a member of this workspace" });
      }

      // Enforce Premium subscription on backend
      await PlanService.checkSlackAutoSyncAllowed(workspaceId);

      const result = await SlackModel.setAutoSyncAndSyncAll({
        workspaceId,
        enabled: Boolean(enabled),
      });

      const io = getIO();
      if (io && result.syncedEvents?.length) {
        for (const ev of result.syncedEvents) {
          io.to(`user:${ev.userId}`).emit("channel:created", { id: ev.channelId });
          io.to(`channel:${ev.channelId}`).emit("channel:member_joined", ev);
        }
      }

      res.json(result);
    } catch (err) {
      handleError(res, err, "SlackController.toggleAutoSync");
    }
  },

  // Get or create 1-to-1 Direct Message
  async getOrCreateDM(req, res) {
    try {
      const { workspaceId, otherUserId } = req.body;
      const userId = req.userId;
      if (!otherUserId) {
        return res.status(400).json({ error: "otherUserId is required" });
      }

      const wsId = workspaceId || "global";
      const channel = await SlackModel.getOrCreateDM(wsId, userId, otherUserId);
      res.json(channel);
    } catch (err) {
      handleError(res, err, "SlackController.getOrCreateDM");
    }
  },

  // Create Group Chat (only creator joins immediately; optional invitees receive invitations)
  async createGroupChat(req, res) {
    try {
      const { workspaceId, name, memberIds, inviteeIds } = req.body;
      const createdBy = req.userId;
      if (!workspaceId || !name || !String(name).trim()) {
        return res.status(400).json({ error: "workspaceId and group name are required" });
      }

      const invites = Array.isArray(inviteeIds)
        ? inviteeIds
        : Array.isArray(memberIds)
        ? memberIds
        : [];

      const channel = await SlackModel.createGroupChat(workspaceId, name, invites, createdBy);

      const io = getIO();
      if (io) {
        io.to(`user:${createdBy}`).emit("channel:created", channel);
        for (const mid of invites) {
          if (mid && mid !== createdBy) {
            io.to(`user:${mid}`).emit("channel:invite", {
              channelId: channel.id,
              channelName: channel.name,
              invitedBy: createdBy,
            });
          }
        }
      }

      res.status(201).json(channel);
    } catch (err) {
      handleError(res, err, "SlackController.createGroupChat");
    }
  },

  // Get channel members & pending invites
  async getChannelMembers(req, res) {
    try {
      const { channelId } = req.params;
      const userId = req.userId;
      if (!(await SlackModel.isChannelMember(channelId, userId))) {
        return res.status(403).json({ error: "You are not a member of this channel" });
      }
      const channel = await SlackModel.getChannelById(channelId, userId);
      if (!channel) return res.status(404).json({ error: "Channel not found" });

      const pendingInvites = await SlackModel.getChannelInvites(channelId);
      res.json({
        members: channel.members || [],
        pendingInvites,
        created_by: channel.created_by,
        is_admin: channel.created_by === userId,
      });
    } catch (err) {
      handleError(res, err, "SlackController.getChannelMembers");
    }
  },

  // Send group/channel invitation to another Pulse AI user
  async inviteToChannel(req, res) {
    try {
      const { channelId } = req.params;
      const { inviteeUserId } = req.body;
      const userId = req.userId;

      if (!inviteeUserId) {
        return res.status(400).json({ error: "inviteeUserId is required" });
      }

      const channel = await SlackModel.getChannelById(channelId, userId);
      if (!channel) return res.status(404).json({ error: "Group or channel not found" });

      if (!(await SlackModel.isChannelMember(channelId, userId))) {
        return res.status(403).json({ error: "You are not a member of this group" });
      }

      // Group admin check (creator is admin of manual groups)
      if (channel.type === "group" && channel.created_by && channel.created_by !== userId) {
        return res.status(403).json({ error: "Only the group admin can invite members to this group" });
      }

      const invite = await SlackModel.inviteToChannel({
        channelId,
        invitedBy: userId,
        inviteeUserId,
      });

      const io = getIO();
      if (io) {
        io.to(`user:${inviteeUserId}`).emit("channel:invite", invite);
      }

      res.status(201).json(invite);
    } catch (err) {
      handleError(res, err, "SlackController.inviteToChannel");
    }
  },

  // Get pending group invitations for the logged-in user
  async getPendingInvites(req, res) {
    try {
      const invites = await SlackModel.getPendingInvitesForUser(req.userId);
      res.json(invites);
    } catch (err) {
      handleError(res, err, "SlackController.getPendingInvites");
    }
  },

  // Accept a group invitation
  async acceptChannelInvite(req, res) {
    try {
      const { inviteId } = req.params;
      const userId = req.userId;

      const { invite, channel } = await SlackModel.acceptChannelInvite(inviteId, userId);

      const io = getIO();
      if (io && channel) {
        io.to(`user:${userId}`).emit("channel:created", channel);
        io.to(`channel:${channel.id}`).emit("channel:member_joined", {
          channelId: channel.id,
          userId,
        });
      }

      res.json({ message: "Joined group successfully", invite, channel });
    } catch (err) {
      handleError(res, err, "SlackController.acceptChannelInvite");
    }
  },

  // Reject a group invitation
  async rejectChannelInvite(req, res) {
    try {
      const { inviteId } = req.params;
      const result = await SlackModel.rejectChannelInvite(inviteId, req.userId);
      res.json(result);
    } catch (err) {
      handleError(res, err, "SlackController.rejectChannelInvite");
    }
  },

  // Leave a group/channel (does NOT log user out of Pulse AI)
  async leaveChannel(req, res) {
    try {
      const { channelId } = req.params;
      const userId = req.userId;

      const result = await SlackModel.leaveChannel(channelId, userId);

      const io = getIO();
      if (io) {
        io.to(`channel:${channelId}`).emit("channel:member_left", {
          channelId,
          userId,
        });
      }

      res.json(result);
    } catch (err) {
      handleError(res, err, "SlackController.leaveChannel");
    }
  },

  // Block / Unblock users
  async getBlockedUsers(req, res) {
    try {
      const blocked = await SlackModel.getBlockedUsers(req.userId);
      res.json(blocked);
    } catch (err) {
      handleError(res, err, "SlackController.getBlockedUsers");
    }
  },

  async blockUser(req, res) {
    try {
      const { targetUserId } = req.body;
      const result = await SlackModel.blockUser(req.userId, targetUserId);
      res.json(result);
    } catch (err) {
      handleError(res, err, "SlackController.blockUser");
    }
  },

  async unblockUser(req, res) {
    try {
      const { targetUserId } = req.params;
      const result = await SlackModel.unblockUser(req.userId, targetUserId);
      res.json(result);
    } catch (err) {
      handleError(res, err, "SlackController.unblockUser");
    }
  },

  // Get messages for a channel
  async getMessages(req, res) {
    try {
      const { channelId } = req.params;
      if (!(await SlackModel.isChannelMember(channelId, req.userId))) {
        return res.status(403).json({ error: "You are not a member of this channel" });
      }

      const { parentId, limit, before } = req.query;
      const messages = await SlackModel.getMessages(channelId, {
        parentId: parentId || null,
        limit: limit ? Number(limit) : 50,
        before: before || null,
      });
      res.json(messages);
    } catch (err) {
      handleError(res, err, "SlackController.getMessages");
    }
  },

  // Post a message
  async createMessage(req, res) {
    try {
      const { channelId } = req.params;
      const { content, parentId, taskCardId } = req.body;
      const userId = req.userId;

      if (!channelId || !userId) {
        return res.status(400).json({ error: "channelId and userId are required" });
      }
      if (!(await SlackModel.isChannelMember(channelId, userId))) {
        return res.status(403).json({ error: "You are not a member of this channel" });
      }

      let fileUrl = null;
      let fileName = null;
      let fileType = null;
      let fileSize = null;

      if (req.file) {
        fileUrl = `/uploads/${req.file.filename}`;
        fileName = req.file.originalname;
        fileType = req.file.mimetype;
        fileSize = req.file.size;
      }

      const message = await SlackModel.createMessage({
        channelId,
        userId,
        content: content || "",
        fileUrl,
        fileName,
        fileType,
        fileSize,
        parentId: parentId || null,
        taskCardId: taskCardId || null,
      });

      const io = getIO();
      if (io) {
        io.to(`channel:${channelId}`).emit("message:new", message);

        const mentionMatches = (content || "").match(/@(\w+)/g);
        if (mentionMatches) {
          io.to(`channel:${channelId}`).emit("message:mention", {
            message,
            mentions: mentionMatches.map((m) => m.slice(1).toLowerCase()),
          });
        }
      }

      res.status(201).json(message);
    } catch (err) {
      handleError(res, err, "SlackController.createMessage");
    }
  },

  // Edit message
  async updateMessage(req, res) {
    try {
      const { messageId } = req.params;
      const { content } = req.body;
      const userId = req.userId;

      const updated = await SlackModel.updateMessage(messageId, userId, content);

      const io = getIO();
      if (io && updated) {
        io.to(`channel:${updated.channel_id}`).emit("message:updated", updated);
      }

      res.json(updated);
    } catch (err) {
      handleError(res, err, "SlackController.updateMessage");
    }
  },

  // Delete message
  async deleteMessage(req, res) {
    try {
      const { messageId } = req.params;
      const userId = req.userId;
      const { channelId } = req.body;

      const result = await SlackModel.deleteMessage(messageId, userId);

      const io = getIO();
      if (io && channelId) {
        io.to(`channel:${channelId}`).emit("message:deleted", { messageId, channelId });
      }

      res.json(result);
    } catch (err) {
      handleError(res, err, "SlackController.deleteMessage");
    }
  },

  // Toggle reaction
  async toggleReaction(req, res) {
    try {
      const { messageId } = req.params;
      const { emoji, channelId } = req.body;
      const userId = req.userId;

      const reactions = await SlackModel.toggleReaction(messageId, userId, emoji);

      const io = getIO();
      if (io && channelId) {
        io.to(`channel:${channelId}`).emit("reaction:updated", {
          messageId,
          reactions,
        });
      }

      res.json({ messageId, reactions });
    } catch (err) {
      handleError(res, err, "SlackController.toggleReaction");
    }
  },

  // Toggle pin
  async togglePin(req, res) {
    try {
      const { messageId } = req.params;
      const pinResult = await SlackModel.togglePin(messageId);

      const io = getIO();
      if (io && pinResult) {
        io.to(`channel:${pinResult.channel_id}`).emit("message:pinned", pinResult);
      }

      res.json(pinResult);
    } catch (err) {
      handleError(res, err, "SlackController.togglePin");
    }
  },

  // Get pinned messages
  async getPinned(req, res) {
    try {
      const { channelId } = req.params;
      if (!(await SlackModel.isChannelMember(channelId, req.userId))) {
        return res.status(403).json({ error: "You are not a member of this channel" });
      }
      const pinned = await SlackModel.getPinnedMessages(channelId);
      res.json(pinned);
    } catch (err) {
      handleError(res, err, "SlackController.getPinned");
    }
  },

  // Mark channel read
  async markRead(req, res) {
    try {
      const { channelId } = req.params;
      const userId = req.userId;
      if (!(await SlackModel.isChannelMember(channelId, userId))) {
        return res.status(403).json({ error: "You are not a member of this channel" });
      }
      await SlackModel.markAsRead(channelId, userId);
      res.json({ success: true, channelId, userId });
    } catch (err) {
      handleError(res, err, "SlackController.markRead");
    }
  },

  // Global search
  async search(req, res) {
    try {
      const { workspaceId } = req.params;
      const { q } = req.query;
      const userId = req.userId;

      if (!q || !userId) {
        return res.json([]);
      }

      const results = await SlackModel.search(workspaceId, q, userId);
      res.json(results);
    } catch (err) {
      handleError(res, err, "SlackController.search");
    }
  },

  // Convert message into Pulse task
  async convertToTask(req, res) {
    try {
      const { messageId, boardId, listId, title, description } = req.body;
      const userId = req.userId;

      if (!messageId || !listId || !userId) {
        return res.status(400).json({ error: "messageId and listId are required" });
      }

      const card = await SlackModel.convertToTask({
        messageId,
        boardId,
        listId,
        title,
        description,
        createdBy: userId,
      });

      const io = getIO();
      if (io && req.body.channelId) {
        io.to(`channel:${req.body.channelId}`).emit("task:linked", {
          messageId,
          card,
        });
      }

      res.status(201).json(card);
    } catch (err) {
      handleError(res, err, "SlackController.convertToTask");
    }
  },

  // Share task link directly into channel
  async shareTask(req, res) {
    try {
      const { channelId, cardId, note } = req.body;
      const userId = req.userId;

      if (!channelId || !cardId || !userId) {
        return res.status(400).json({ error: "channelId and cardId are required" });
      }
      if (!(await SlackModel.isChannelMember(channelId, userId))) {
        return res.status(403).json({ error: "You are not a member of this channel" });
      }

      const message = await SlackModel.createMessage({
        channelId,
        userId,
        content: note ? note : "Shared a Pulse task:",
        taskCardId: cardId,
      });

      const io = getIO();
      if (io) {
        io.to(`channel:${channelId}`).emit("message:new", message);
      }

      res.status(201).json(message);
    } catch (err) {
      handleError(res, err, "SlackController.shareTask");
    }
  },
};
