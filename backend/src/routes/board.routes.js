import express from "express";
import { BoardController } from "../controllers/board.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
// import { requireAuth } from "../middleware/auth.middleware.js";
const router = express.Router();

router.get("/workspace/:workspaceId", BoardController.list);
router.get("/:boardId", BoardController.getOne);
router.get("/:boardId/full", BoardController.getFull);
router.post("/", BoardController.create);
router.patch("/:boardId", BoardController.update);
router.delete("/:boardId", requireAuth, BoardController.remove);
router.get("/user/:userId", BoardController.listForUser);
router.post("/full", requireAuth, BoardController.createFull);

export default router;