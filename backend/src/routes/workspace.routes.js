import express from "express";
import { WorkspaceController } from "../controllers/workspace.controller.js";

const router = express.Router();

router.get("/:workspaceId/members", WorkspaceController.getMembers);
router.post("/members", WorkspaceController.addMember);
export default router;
