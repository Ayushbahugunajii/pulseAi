import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { SlackController } from "../controllers/slack.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "../../uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `slack-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit
});

const router = express.Router();

// Protect all Sipper/Slack routes with JWT auth
router.use(requireAuth);

// Channels & Groups
router.get("/workspace/:workspaceId/channels", SlackController.getChannels);
router.post("/channels", SlackController.createChannel);
router.post("/board-channel", SlackController.createBoardChannel);
router.post("/auto-sync", SlackController.toggleAutoSync);
router.post("/dm", SlackController.getOrCreateDM);
router.post("/group", SlackController.createGroupChat);
router.get("/channels/:channelId/members", SlackController.getChannelMembers);
router.post("/channels/:channelId/invite", SlackController.inviteToChannel);
router.post("/channels/:channelId/leave", SlackController.leaveChannel);

// Group Invitations
router.get("/invites/pending", SlackController.getPendingInvites);
router.post("/invites/:inviteId/accept", SlackController.acceptChannelInvite);
router.post("/invites/:inviteId/reject", SlackController.rejectChannelInvite);

// User Blocking
router.get("/blocked", SlackController.getBlockedUsers);
router.post("/block", SlackController.blockUser);
router.delete("/block/:targetUserId", SlackController.unblockUser);

// Messages
router.get("/channels/:channelId/messages", SlackController.getMessages);
router.post("/channels/:channelId/messages", upload.single("file"), SlackController.createMessage);
router.patch("/messages/:messageId", SlackController.updateMessage);
router.delete("/messages/:messageId", SlackController.deleteMessage);

// Reactions & Pins
router.post("/messages/:messageId/reactions", SlackController.toggleReaction);
router.post("/messages/:messageId/pin", SlackController.togglePin);
router.get("/channels/:channelId/pins", SlackController.getPinned);

// Read receipts
router.post("/channels/:channelId/read", SlackController.markRead);

// Search
router.get("/workspace/:workspaceId/search", SlackController.search);

// Task integration
router.post("/convert-to-task", SlackController.convertToTask);
router.post("/share-task", SlackController.shareTask);

export default router;
