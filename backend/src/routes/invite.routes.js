import express from "express";
import { InviteController } from "../controllers/invite.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", requireAuth, InviteController.send);
router.post("/:inviteId/accept", requireAuth, InviteController.accept);
router.post("/:inviteId/reject", requireAuth, InviteController.reject);

export default router;
