import express from "express";
import { NotificationController } from "../controllers/notification.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", requireAuth, NotificationController.list);
router.get(
  "/invite/:inviteId",
  requireAuth,
  NotificationController.getInviteDetail,
);
router.patch("/:id/read", requireAuth, NotificationController.markRead);
router.patch("/read-all", requireAuth, NotificationController.markAllRead);

export default router;
