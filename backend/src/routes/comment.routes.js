import express from "express";
import { CommentController } from "../controllers/comment.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/card/:cardId", requireAuth, CommentController.list);
router.post("/", requireAuth, CommentController.create);
router.delete("/:commentId", requireAuth, CommentController.remove);

export default router;
