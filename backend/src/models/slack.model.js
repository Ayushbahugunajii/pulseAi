import { pool } from "../db/connection.js";
import { randomUUID } from "crypto";
import { PlanService } from "../services/plan.service.js";

export const SlackModel = {
  // Check whether a user is a member of a channel
  async isChannelMember(channelId, userId) {
    const [rows] = await pool.query(
      "SELECT id FROM slack_channel_members WHERE channel_id = ? AND user_id = ? LIMIT 1",
      [channelId, userId]
    );
    return rows.length > 0;
  },

  // Safely add a member once (no duplicates)
  async addMemberOnce(channelId, userId) {
    if (!channelId || !userId) return false;
    const [existing] = await pool.query(
      "SELECT id FROM slack_channel_members WHERE channel_id = ? AND user_id = ? LIMIT 1",
      [channelId, userId]
    );
    if (existing.length > 0) return false;

    await pool.query(
      "INSERT IGNORE INTO slack_channel_members (id, channel_id, user_id, last_read_at) VALUES (?, ?, ?, NOW())",
      [randomUUID(), channelId, userId]
    );
    return true;
  },

  // Check if either user has blocked the other
  async isBlockedBetween(userA, userB) {
    if (!userA || !userB) return false;
    const [rows] = await pool.query(
      `SELECT id, blocker_id, blocked_id
       FROM slack_blocked_users
       WHERE (blocker_id = ? AND blocked_id = ?)
          OR (blocker_id = ? AND blocked_id = ?)
       LIMIT 1`,
      [userA, userB, userB, userA]
    );
    return rows[0] || null;
  },

  async blockUser(blockerId, blockedId) {
    if (!blockerId || !blockedId || blockerId === blockedId) {
      const err = new Error("Invalid user to block");
      err.status = 400;
      throw err;
    }
    await pool.query(
      "INSERT IGNORE INTO slack_blocked_users (id, blocker_id, blocked_id) VALUES (?, ?, ?)",
      [randomUUID(), blockerId, blockedId]
    );
    return { blockerId, blockedId, blocked: true };
  },

  async unblockUser(blockerId, blockedId) {
    await pool.query(
      "DELETE FROM slack_blocked_users WHERE blocker_id = ? AND blocked_id = ?",
      [blockerId, blockedId]
    );
    return { blockerId, blockedId, blocked: false };
  },

  async getBlockedUsers(userId) {
    const [rows] = await pool.query(
      `SELECT sb.blocked_id AS id, sb.created_at AS blocked_at, u.name, u.email, u.avatar_url
       FROM slack_blocked_users sb
       JOIN users u ON u.id = sb.blocked_id
       WHERE sb.blocker_id = ?
       ORDER BY sb.created_at DESC`,
      [userId]
    );
    return rows;
  },

  // Get all channels, groups & DMs where the user is a member (empty by default for new users)
  async getChannelsForUser(workspaceId, userId) {
    const [rows] = await pool.query(
      `SELECT 
        c.id, c.workspace_id, c.board_id, c.name, c.topic, c.description, c.type, c.created_by, c.created_at,
        cm.last_read_at,
        (
          SELECT COUNT(*) 
          FROM slack_messages m 
          WHERE m.channel_id = c.id 
            AND m.deleted_at IS NULL
            AND m.parent_id IS NULL
            AND m.created_at > COALESCE(cm.last_read_at, '1970-01-01')
            AND m.user_id != ?
        ) AS unread_count,
        (
          SELECT COUNT(*)
          FROM slack_channel_members cm_sub
          WHERE cm_sub.channel_id = c.id
        ) AS member_count,
        (
          SELECT m.content 
          FROM slack_messages m 
          WHERE m.channel_id = c.id AND m.deleted_at IS NULL 
          ORDER BY m.created_at DESC LIMIT 1
        ) AS last_message_content,
        (
          SELECT m.created_at 
          FROM slack_messages m 
          WHERE m.channel_id = c.id AND m.deleted_at IS NULL 
          ORDER BY m.created_at DESC LIMIT 1
        ) AS last_message_at
      FROM slack_channels c
      JOIN slack_channel_members cm ON cm.channel_id = c.id AND cm.user_id = ?
      ORDER BY 
        CASE WHEN c.type IN ('public', 'private') THEN 1 WHEN c.type = 'group' THEN 2 ELSE 3 END,
        c.created_at DESC`,
      [userId, userId]
    );

    const [blockedRows] = await pool.query(
      "SELECT blocker_id, blocked_id FROM slack_blocked_users WHERE blocker_id = ? OR blocked_id = ?",
      [userId, userId]
    );
    const blockedByMe = new Set(
      blockedRows.filter((b) => b.blocker_id === userId).map((b) => b.blocked_id)
    );
    const blockedMe = new Set(
      blockedRows.filter((b) => b.blocked_id === userId).map((b) => b.blocker_id)
    );

    for (const channel of rows) {
      channel.is_admin = channel.created_by === userId;

      const [members] = await pool.query(
        `SELECT u.id, u.name, u.email, u.avatar_url
         FROM slack_channel_members cm
         JOIN users u ON u.id = cm.user_id
         WHERE cm.channel_id = ?
         ORDER BY cm.created_at ASC`,
        [channel.id]
      );
      channel.members = members.map((m) => ({
        ...m,
        is_admin: channel.created_by === m.id,
        is_blocked_by_me: blockedByMe.has(m.id),
      }));

      if (channel.type === "direct") {
        const otherUser = members.find((m) => m.id !== userId) || members[0];
        if (otherUser) {
          channel.displayName = otherUser.name;
          channel.displayAvatar = otherUser.avatar_url;
          channel.otherUserId = otherUser.id;
          channel.otherUserEmail = otherUser.email;
          channel.is_blocked_by_me = blockedByMe.has(otherUser.id);
          channel.has_blocked_me = blockedMe.has(otherUser.id);
          channel.is_blocked =
            blockedByMe.has(otherUser.id) || blockedMe.has(otherUser.id);
        }
      }
    }

    return rows;
  },

  // Create a manual channel or group (only creator is added immediately; any invitees receive invites)
  async createChannel({
    workspaceId,
    name,
    topic = "",
    description = "",
    type = "group",
    createdBy,
    boardId = null,
    inviteeIds = [],
  }) {
    const channelId = randomUUID();
    const cleanName =
      type === "group"
        ? String(name).trim().slice(0, 100)
        : String(name)
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, "-")
            .replace(/^-+|-+$/g, "") || "channel";

    await pool.query(
      "INSERT INTO slack_channels (id, workspace_id, board_id, name, topic, description, type, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [channelId, workspaceId, boardId, cleanName, topic, description, type, createdBy]
    );

    // Add creator as the initial member
    await this.addMemberOnce(channelId, createdBy);

    // Send invites to any initial invitees (never add them without acceptance!)
    if (Array.isArray(inviteeIds) && inviteeIds.length > 0) {
      for (const uid of inviteeIds) {
        if (uid && uid !== createdBy) {
          try {
            await this.inviteToChannel({
              channelId,
              invitedBy: createdBy,
              inviteeUserId: uid,
            });
          } catch {
            // Skip invalid/duplicate invites cleanly
          }
        }
      }
    }

    return this.getChannelById(channelId, createdBy);
  },

  // Create channel linked to a board (Free for all users; auto-syncs board members when Premium auto-sync is enabled)
  async createBoardChannel({ boardId, workspaceId, name, createdBy }) {
    const [existing] = await pool.query(
      "SELECT id FROM slack_channels WHERE board_id = ? LIMIT 1",
      [boardId]
    );

    let channelId;
    if (existing.length > 0) {
      channelId = existing[0].id;
    } else {
      channelId = randomUUID();
      const slug =
        String(name || "board")
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, "-")
          .replace(/^-+|-+$/g, "") || "board-channel";

      await pool.query(
        "INSERT INTO slack_channels (id, workspace_id, board_id, name, topic, description, type, created_by) VALUES (?, ?, ?, ?, ?, ?, 'private', ?)",
        [
          channelId,
          workspaceId,
          boardId,
          slug.slice(0, 90),
          `Sipper channel for ${name}`,
          `Channel for board "${name}"`,
          createdBy,
        ]
      );
    }

    const plan = await PlanService.getEffectivePlan(workspaceId);
    const memberSet = new Set([createdBy]);

    // Only auto-add board owner + accepted board members when Premium auto-sync is enabled
    if (plan.is_premium && plan.auto_sync_sipper) {
      const [boardMembers] = await pool.query(
        "SELECT user_id FROM board_members WHERE board_id = ?",
        [boardId]
      );
      const [acceptedInvites] = await pool.query(
        "SELECT invited_user_id AS user_id FROM invites WHERE board_id = ? AND status = 'accepted'",
        [boardId]
      );
      const [wsOwners] = await pool.query(
        "SELECT user_id FROM workspace_members WHERE workspace_id = ? AND role = 'owner'",
        [workspaceId]
      );

      for (const row of boardMembers) memberSet.add(row.user_id);
      for (const row of acceptedInvites) memberSet.add(row.user_id);
      for (const row of wsOwners) memberSet.add(row.user_id);
    }

    const syncedUserIds = [];
    for (const uid of memberSet) {
      if (uid) {
        await this.addMemberOnce(channelId, uid);
        syncedUserIds.push(uid);
      }
    }

    const channel = await this.getChannelById(channelId, createdBy);
    return { channel, syncedUserIds };
  },

  // Toggle workspace auto-sync and immediately sync accepted board members to board channels
  async setAutoSyncAndSyncAll({ workspaceId, enabled }) {
    await pool.query(
      "UPDATE workspaces SET auto_sync_sipper = ? WHERE id = ?",
      [enabled ? 1 : 0, workspaceId]
    );

    const syncedEvents = [];
    if (enabled) {
      const [boardChannels] = await pool.query(
        "SELECT id, board_id, created_by FROM slack_channels WHERE workspace_id = ? AND board_id IS NOT NULL",
        [workspaceId]
      );
      const [wsOwners] = await pool.query(
        "SELECT user_id FROM workspace_members WHERE workspace_id = ? AND role = 'owner'",
        [workspaceId]
      );

      for (const ch of boardChannels) {
        const [boardMembers] = await pool.query(
          "SELECT user_id FROM board_members WHERE board_id = ?",
          [ch.board_id]
        );
        const [acceptedInvites] = await pool.query(
          "SELECT invited_user_id AS user_id FROM invites WHERE board_id = ? AND status = 'accepted'",
          [ch.board_id]
        );

        const uids = new Set();
        if (ch.created_by) uids.add(ch.created_by);
        for (const r of wsOwners) uids.add(r.user_id);
        for (const r of boardMembers) uids.add(r.user_id);
        for (const r of acceptedInvites) uids.add(r.user_id);

        for (const uid of uids) {
          if (uid) {
            const added = await this.addMemberOnce(ch.id, uid);
            if (added) {
              syncedEvents.push({ channelId: ch.id, userId: uid });
            }
          }
        }
      }
    }

    return { auto_sync_sipper: Boolean(enabled), syncedEvents };
  },

  // Sync a newly accepted board member into the board's linked Sipper channel (Premium + auto-sync enabled)
  async syncBoardMemberOnInviteAccept({ boardId, workspaceId, userId }) {
    if (!boardId || !userId) return null;
    const plan = await PlanService.getEffectivePlan(workspaceId);
    if (!plan.is_premium || !plan.auto_sync_sipper) return null;

    const [channels] = await pool.query(
      "SELECT id FROM slack_channels WHERE board_id = ? LIMIT 1",
      [boardId]
    );
    if (!channels.length) return null;

    const channelId = channels[0].id;
    await this.addMemberOnce(channelId, userId);
    return this.getChannelById(channelId, userId);
  },

  // Get or create 1-to-1 Direct Message across accounts/workspaces
  async getOrCreateDM(workspaceId, user1Id, user2Id) {
    if (user1Id === user2Id) {
      const [selfExisting] = await pool.query(
        `SELECT c.id
         FROM slack_channels c
         JOIN slack_channel_members m1 ON m1.channel_id = c.id AND m1.user_id = ?
         WHERE c.type = 'direct'
           AND (SELECT COUNT(*) FROM slack_channel_members cm WHERE cm.channel_id = c.id) = 1
         LIMIT 1`,
        [user1Id]
      );
      if (selfExisting.length > 0) {
        return this.getChannelById(selfExisting[0].id, user1Id);
      }
    } else {
      const [existing] = await pool.query(
        `SELECT c.id 
         FROM slack_channels c
         JOIN slack_channel_members m1 ON m1.channel_id = c.id AND m1.user_id = ?
         JOIN slack_channel_members m2 ON m2.channel_id = c.id AND m2.user_id = ?
         WHERE c.type = 'direct'
         LIMIT 1`,
        [user1Id, user2Id]
      );

      if (existing.length > 0) {
        return this.getChannelById(existing[0].id, user1Id);
      }
    }

    const channelId = randomUUID();
    await pool.query(
      "INSERT INTO slack_channels (id, workspace_id, name, type, created_by) VALUES (?, ?, ?, 'direct', ?)",
      [channelId, workspaceId, `dm-${user1Id.slice(0, 8)}-${user2Id.slice(0, 8)}`, user1Id]
    );

    await this.addMemberOnce(channelId, user1Id);
    if (user2Id !== user1Id) {
      await this.addMemberOnce(channelId, user2Id);
    }

    return this.getChannelById(channelId, user1Id);
  },

  // Create Group Chat (only creator joins immediately; optional invitees receive invites)
  async createGroupChat(workspaceId, name, inviteeIds = [], createdBy) {
    const groupName = String(name || "").trim() || "New Group";
    return this.createChannel({
      workspaceId,
      name: groupName,
      type: "group",
      createdBy,
      inviteeIds,
    });
  },

  // Invite a user to a group/channel (joins only after accepting)
  async inviteToChannel({ channelId, invitedBy, inviteeUserId }) {
    const [chRows] = await pool.query("SELECT * FROM slack_channels WHERE id = ?", [channelId]);
    const channel = chRows[0];
    if (!channel) {
      const err = new Error("Channel or group not found");
      err.status = 404;
      throw err;
    }
    if (channel.type === "direct") {
      const err = new Error("Cannot invite members to a direct message");
      err.status = 400;
      throw err;
    }
    if (inviteeUserId === invitedBy) {
      const err = new Error("You are already in this group");
      err.status = 400;
      throw err;
    }

    // Check if already a member
    if (await this.isChannelMember(channelId, inviteeUserId)) {
      const err = new Error("User is already a member of this group");
      err.status = 400;
      throw err;
    }

    // Check block list
    if (await this.isBlockedBetween(invitedBy, inviteeUserId)) {
      const err = new Error("Cannot invite this user due to block settings");
      err.status = 403;
      throw err;
    }

    const [existingInv] = await pool.query(
      "SELECT * FROM slack_channel_invites WHERE channel_id = ? AND invited_user_id = ? LIMIT 1",
      [channelId, inviteeUserId]
    );

    let inviteId;
    if (existingInv.length > 0) {
      if (existingInv[0].status === "pending") {
        const err = new Error("An invitation is already pending for this user");
        err.status = 400;
        throw err;
      }
      inviteId = existingInv[0].id;
      await pool.query(
        "UPDATE slack_channel_invites SET status = 'pending', invited_by = ?, created_at = NOW() WHERE id = ?",
        [invitedBy, inviteId]
      );
    } else {
      inviteId = randomUUID();
      await pool.query(
        `INSERT INTO slack_channel_invites (id, channel_id, workspace_id, invited_by, invited_user_id, status)
         VALUES (?, ?, ?, ?, ?, 'pending')`,
        [inviteId, channelId, channel.workspace_id, invitedBy, inviteeUserId]
      );
    }

    const [rows] = await pool.query(
      `SELECT sci.*, c.name AS channel_name, c.type AS channel_type,
              u.name AS inviter_name, u.email AS inviter_email,
              iu.name AS invitee_name, iu.email AS invitee_email
       FROM slack_channel_invites sci
       JOIN slack_channels c ON c.id = sci.channel_id
       JOIN users u ON u.id = sci.invited_by
       JOIN users iu ON iu.id = sci.invited_user_id
       WHERE sci.id = ?`,
      [inviteId]
    );

    return rows[0];
  },

  async getPendingInvitesForUser(userId) {
    const [rows] = await pool.query(
      `SELECT sci.*, c.name AS channel_name, c.topic AS channel_topic, c.type AS channel_type,
              u.name AS inviter_name, u.email AS inviter_email, u.avatar_url AS inviter_avatar
       FROM slack_channel_invites sci
       JOIN slack_channels c ON c.id = sci.channel_id
       JOIN users u ON u.id = sci.invited_by
       WHERE sci.invited_user_id = ? AND sci.status = 'pending'
       ORDER BY sci.created_at DESC`,
      [userId]
    );
    return rows;
  },

  async getChannelInvites(channelId) {
    const [rows] = await pool.query(
      `SELECT sci.*, u.name AS invitee_name, u.email AS invitee_email, u.avatar_url AS invitee_avatar
       FROM slack_channel_invites sci
       JOIN users u ON u.id = sci.invited_user_id
       WHERE sci.channel_id = ? AND sci.status = 'pending'
       ORDER BY sci.created_at DESC`,
      [channelId]
    );
    return rows;
  },

  async acceptChannelInvite(inviteId, userId) {
    const [rows] = await pool.query(
      "SELECT * FROM slack_channel_invites WHERE id = ? LIMIT 1",
      [inviteId]
    );
    const invite = rows[0];
    if (!invite) {
      const err = new Error("Invitation not found");
      err.status = 404;
      throw err;
    }
    if (invite.invited_user_id !== userId) {
      const err = new Error("This invitation is not for you");
      err.status = 403;
      throw err;
    }
    if (invite.status === "accepted") {
      await this.addMemberOnce(invite.channel_id, userId);
      const channel = await this.getChannelById(invite.channel_id, userId);
      return { invite, channel };
    }
    if (invite.status !== "pending") {
      const err = new Error("This invitation is no longer pending");
      err.status = 400;
      throw err;
    }

    await pool.query(
      "UPDATE slack_channel_invites SET status = 'accepted' WHERE id = ?",
      [inviteId]
    );
    await this.addMemberOnce(invite.channel_id, userId);
    const channel = await this.getChannelById(invite.channel_id, userId);
    return { invite, channel };
  },

  async rejectChannelInvite(inviteId, userId) {
    const [rows] = await pool.query(
      "SELECT * FROM slack_channel_invites WHERE id = ? LIMIT 1",
      [inviteId]
    );
    const invite = rows[0];
    if (!invite) {
      const err = new Error("Invitation not found");
      err.status = 404;
      throw err;
    }
    if (invite.invited_user_id !== userId) {
      const err = new Error("This invitation is not for you");
      err.status = 403;
      throw err;
    }

    await pool.query(
      "UPDATE slack_channel_invites SET status = 'rejected' WHERE id = ?",
      [inviteId]
    );
    return { rejected: true, inviteId };
  },

  // Leave group/channel (does NOT log out of Pulse AI)
  async leaveChannel(channelId, userId) {
    const [chRows] = await pool.query("SELECT * FROM slack_channels WHERE id = ?", [channelId]);
    const channel = chRows[0];
    if (!channel) {
      const err = new Error("Channel or group not found");
      err.status = 404;
      throw err;
    }
    if (channel.type === "direct") {
      const err = new Error("You cannot leave a direct message conversation");
      err.status = 400;
      throw err;
    }
    if (!(await this.isChannelMember(channelId, userId))) {
      const err = new Error("You are not a member of this group");
      err.status = 403;
      throw err;
    }

    await pool.query(
      "DELETE FROM slack_channel_members WHERE channel_id = ? AND user_id = ?",
      [channelId, userId]
    );

    // Transfer admin ownership if creator left and members remain
    if (channel.created_by === userId) {
      const [remaining] = await pool.query(
        "SELECT user_id FROM slack_channel_members WHERE channel_id = ? ORDER BY created_at ASC LIMIT 1",
        [channelId]
      );
      if (remaining.length > 0) {
        await pool.query("UPDATE slack_channels SET created_by = ? WHERE id = ?", [
          remaining[0].user_id,
          channelId,
        ]);
      }
    }

    return { left: true, channelId, userId };
  },

  async getChannelById(channelId, currentUserId = null) {
    const [rows] = await pool.query("SELECT * FROM slack_channels WHERE id = ?", [channelId]);
    if (!rows[0]) return null;

    const channel = rows[0];
    const [members] = await pool.query(
      `SELECT u.id, u.name, u.email, u.avatar_url 
       FROM slack_channel_members cm
       JOIN users u ON u.id = cm.user_id
       WHERE cm.channel_id = ?
       ORDER BY cm.created_at ASC`,
      [channelId]
    );

    let blockedByMe = new Set();
    let blockedMe = new Set();
    if (currentUserId) {
      const [blockedRows] = await pool.query(
        "SELECT blocker_id, blocked_id FROM slack_blocked_users WHERE blocker_id = ? OR blocked_id = ?",
        [currentUserId, currentUserId]
      );
      blockedByMe = new Set(
        blockedRows.filter((b) => b.blocker_id === currentUserId).map((b) => b.blocked_id)
      );
      blockedMe = new Set(
        blockedRows.filter((b) => b.blocked_id === currentUserId).map((b) => b.blocker_id)
      );
      channel.is_admin = channel.created_by === currentUserId;
    }

    channel.members = members.map((m) => ({
      ...m,
      is_admin: channel.created_by === m.id,
      is_blocked_by_me: blockedByMe.has(m.id),
    }));
    channel.member_count = members.length;

    if (channel.type === "direct" && currentUserId) {
      const otherUser = members.find((m) => m.id !== currentUserId) || members[0];
      if (otherUser) {
        channel.displayName = otherUser.name;
        channel.displayAvatar = otherUser.avatar_url;
        channel.otherUserId = otherUser.id;
        channel.otherUserEmail = otherUser.email;
        channel.is_blocked_by_me = blockedByMe.has(otherUser.id);
        channel.has_blocked_me = blockedMe.has(otherUser.id);
        channel.is_blocked =
          blockedByMe.has(otherUser.id) || blockedMe.has(otherUser.id);
      }
    }

    return channel;
  },

  // List messages in a channel
  async getMessages(channelId, { parentId = null, limit = 50, before = null }) {
    let query = `
      SELECT 
        m.id, m.channel_id, m.user_id, m.parent_id, m.content,
        m.file_url, m.file_name, m.file_type, m.file_size,
        m.is_pinned, m.task_card_id, m.created_at, m.updated_at, m.deleted_at,
        u.name AS user_name, u.email AS user_email, u.avatar_url AS user_avatar,
        (
          SELECT COUNT(*) 
          FROM slack_messages replies 
          WHERE replies.parent_id = m.id AND replies.deleted_at IS NULL
        ) AS reply_count,
        (
          SELECT MAX(replies.created_at)
          FROM slack_messages replies
          WHERE replies.parent_id = m.id AND replies.deleted_at IS NULL
        ) AS latest_reply_at,
        c.title AS task_card_title, c.is_completed AS task_card_completed,
        l.name AS task_list_name, b.id AS task_board_id, b.name AS task_board_name
      FROM slack_messages m
      JOIN users u ON u.id = m.user_id
      LEFT JOIN cards c ON c.id = m.task_card_id
      LEFT JOIN lists l ON l.id = c.list_id
      LEFT JOIN boards b ON b.id = l.board_id
      WHERE m.channel_id = ? AND m.deleted_at IS NULL
    `;
    const params = [channelId];

    if (parentId) {
      query += " AND m.parent_id = ?";
      params.push(parentId);
    } else {
      query += " AND m.parent_id IS NULL";
    }

    if (before) {
      query += " AND m.created_at < ?";
      params.push(before);
    }

    query += " ORDER BY m.created_at ASC LIMIT ?";
    params.push(Number(limit));

    const [messages] = await pool.query(query, params);

    if (messages.length > 0) {
      const messageIds = messages.map((m) => m.id);
      const [reactions] = await pool.query(
        `SELECT r.message_id, r.emoji, r.user_id, u.name AS user_name
         FROM slack_reactions r
         JOIN users u ON u.id = r.user_id
         WHERE r.message_id IN (?)`,
        [messageIds]
      );

      const reactionsByMessage = {};
      for (const r of reactions) {
        if (!reactionsByMessage[r.message_id]) reactionsByMessage[r.message_id] = {};
        if (!reactionsByMessage[r.message_id][r.emoji]) {
          reactionsByMessage[r.message_id][r.emoji] = {
            emoji: r.emoji,
            count: 0,
            users: [],
          };
        }
        reactionsByMessage[r.message_id][r.emoji].count += 1;
        reactionsByMessage[r.message_id][r.emoji].users.push({ id: r.user_id, name: r.user_name });
      }

      for (const msg of messages) {
        msg.reactions = Object.values(reactionsByMessage[msg.id] || {});
      }
    }

    return messages;
  },

  // Create message (blocks sending in DMs if either party blocked the other)
  async createMessage({ channelId, userId, content, fileUrl = null, fileName = null, fileType = null, fileSize = null, parentId = null, taskCardId = null }) {
    const [chRows] = await pool.query("SELECT * FROM slack_channels WHERE id = ? LIMIT 1", [channelId]);
    const channel = chRows[0];
    if (!channel) {
      const err = new Error("Channel not found");
      err.status = 404;
      throw err;
    }

    if (channel.type === "direct") {
      const [members] = await pool.query(
        "SELECT user_id FROM slack_channel_members WHERE channel_id = ?",
        [channelId]
      );
      const other = members.find((m) => m.user_id !== userId);
      if (other) {
        const block = await this.isBlockedBetween(userId, other.user_id);
        if (block) {
          const err = new Error(
            block.blocker_id === userId
              ? "You have blocked this user. Unblock them to send messages."
              : "You cannot send messages to this user."
          );
          err.status = 403;
          throw err;
        }
      }
    }

    const id = randomUUID();
    await pool.query(
      `INSERT INTO slack_messages 
       (id, channel_id, user_id, parent_id, content, file_url, file_name, file_type, file_size, task_card_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, channelId, userId, parentId, content, fileUrl, fileName, fileType, fileSize, taskCardId]
    );

    await pool.query(
      "UPDATE slack_channel_members SET last_read_at = NOW() WHERE channel_id = ? AND user_id = ?",
      [channelId, userId]
    );

    const [rows] = await pool.query(
      `SELECT 
        m.id, m.channel_id, m.user_id, m.parent_id, m.content,
        m.file_url, m.file_name, m.file_type, m.file_size,
        m.is_pinned, m.task_card_id, m.created_at, m.updated_at, m.deleted_at,
        u.name AS user_name, u.email AS user_email, u.avatar_url AS user_avatar,
        0 AS reply_count, NULL AS latest_reply_at,
        c.title AS task_card_title, c.is_completed AS task_card_completed,
        l.name AS task_list_name, b.id AS task_board_id, b.name AS task_board_name
       FROM slack_messages m
       JOIN users u ON u.id = m.user_id
       LEFT JOIN cards c ON c.id = m.task_card_id
       LEFT JOIN lists l ON l.id = c.list_id
       LEFT JOIN boards b ON b.id = l.board_id
       WHERE m.id = ?`,
      [id]
    );

    const message = rows[0];
    message.reactions = [];
    return message;
  },

  // Edit message
  async updateMessage(messageId, userId, content) {
    await pool.query(
      "UPDATE slack_messages SET content = ?, updated_at = NOW() WHERE id = ? AND user_id = ?",
      [content, messageId, userId]
    );
    const [rows] = await pool.query(
      `SELECT m.*, u.name AS user_name, u.avatar_url AS user_avatar 
       FROM slack_messages m
       JOIN users u ON u.id = m.user_id
       WHERE m.id = ?`,
      [messageId]
    );
    return rows[0];
  },

  // Delete message
  async deleteMessage(messageId, userId) {
    await pool.query(
      "UPDATE slack_messages SET deleted_at = NOW() WHERE id = ? AND user_id = ?",
      [messageId, userId]
    );
    return { deleted: true, id: messageId };
  },

  // Toggle reaction
  async toggleReaction(messageId, userId, emoji) {
    const [existing] = await pool.query(
      "SELECT id FROM slack_reactions WHERE message_id = ? AND user_id = ? AND emoji = ?",
      [messageId, userId, emoji]
    );

    if (existing.length > 0) {
      await pool.query("DELETE FROM slack_reactions WHERE id = ?", [existing[0].id]);
    } else {
      await pool.query(
        "INSERT INTO slack_reactions (id, message_id, user_id, emoji) VALUES (UUID(), ?, ?, ?)",
        [messageId, userId, emoji]
      );
    }

    const [reactions] = await pool.query(
      `SELECT r.emoji, r.user_id, u.name AS user_name
       FROM slack_reactions r
       JOIN users u ON u.id = r.user_id
       WHERE r.message_id = ?`,
      [messageId]
    );

    const grouped = {};
    for (const r of reactions) {
      if (!grouped[r.emoji]) {
        grouped[r.emoji] = { emoji: r.emoji, count: 0, users: [] };
      }
      grouped[r.emoji].count += 1;
      grouped[r.emoji].users.push({ id: r.user_id, name: r.user_name });
    }

    return Object.values(grouped);
  },

  // Toggle pin
  async togglePin(messageId) {
    const [rows] = await pool.query("SELECT is_pinned, channel_id FROM slack_messages WHERE id = ?", [messageId]);
    if (!rows[0]) return null;

    const newPinned = !rows[0].is_pinned;
    await pool.query("UPDATE slack_messages SET is_pinned = ? WHERE id = ?", [newPinned, messageId]);
    return { id: messageId, is_pinned: newPinned, channel_id: rows[0].channel_id };
  },

  // Get pinned messages for a channel
  async getPinnedMessages(channelId) {
    const [rows] = await pool.query(
      `SELECT 
        m.id, m.channel_id, m.user_id, m.content, m.file_url, m.file_name, m.created_at,
        u.name AS user_name, u.avatar_url AS user_avatar
       FROM slack_messages m
       JOIN users u ON u.id = m.user_id
       WHERE m.channel_id = ? AND m.is_pinned = TRUE AND m.deleted_at IS NULL
       ORDER BY m.created_at DESC`,
      [channelId]
    );
    return rows;
  },

  // Mark channel as read
  async markAsRead(channelId, userId) {
    await pool.query(
      "UPDATE slack_channel_members SET last_read_at = NOW() WHERE channel_id = ? AND user_id = ?",
      [channelId, userId]
    );
  },

  // Global search across user's joined channels & DMs
  async search(workspaceId, query, userId) {
    const searchTerm = `%${query}%`;
    const [rows] = await pool.query(
      `SELECT 
        m.id, m.channel_id, m.user_id, m.content, m.file_url, m.file_name, m.created_at,
        u.name AS user_name, u.avatar_url AS user_avatar,
        c.name AS channel_name, c.type AS channel_type
       FROM slack_messages m
       JOIN slack_channels c ON c.id = m.channel_id
       JOIN slack_channel_members cm ON cm.channel_id = c.id AND cm.user_id = ?
       JOIN users u ON u.id = m.user_id
       WHERE m.deleted_at IS NULL
         AND (m.content LIKE ? OR m.file_name LIKE ?)
       ORDER BY m.created_at DESC
       LIMIT 40`,
      [userId, searchTerm, searchTerm]
    );
    return rows;
  },

  // Convert a message to a Pulse/Trello Card
  async convertToTask({ messageId, boardId, listId, title, description, createdBy }) {
    const [msgRows] = await pool.query("SELECT * FROM slack_messages WHERE id = ?", [messageId]);
    if (!msgRows[0]) throw new Error("Message not found");

    const msg = msgRows[0];
    const cardTitle = title || (msg.content ? msg.content.slice(0, 80) : "New Task from Sipper");
    const cardDesc = description || msg.content || "";

    const [posRows] = await pool.query(
      "SELECT COALESCE(MAX(position), 0) + 1 AS next_pos FROM cards WHERE list_id = ?",
      [listId]
    );
    const position = posRows[0]?.next_pos || 1;

    const cardId = randomUUID();
    await pool.query(
      "INSERT INTO cards (id, list_id, title, description, position, created_by) VALUES (?, ?, ?, ?, ?, ?)",
      [cardId, listId, cardTitle, cardDesc, position, createdBy]
    );

    await pool.query("UPDATE slack_messages SET task_card_id = ? WHERE id = ?", [cardId, messageId]);

    const [card] = await pool.query(
      `SELECT c.*, l.name AS list_name, b.id AS board_id, b.name AS board_name
       FROM cards c
       JOIN lists l ON l.id = c.list_id
       JOIN boards b ON b.id = l.board_id
       WHERE c.id = ?`,
      [cardId]
    );

    return card[0];
  },
};
