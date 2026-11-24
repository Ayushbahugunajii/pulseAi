import express from "express";
import { AiController } from "../controllers/ai.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/subtasks", requireAuth, AiController.subtasks);
router.post("/summarize-comments", requireAuth, AiController.summarizeComments);
router.post("/board", requireAuth, AiController.board);
router.post("/plan-board-update", requireAuth, AiController.planBoardUpdate);
router.post("/apply-board-update", requireAuth, AiController.applyBoardUpdate);
router.post("/weekly-report", requireAuth, AiController.weeklyReport);
router.post("/suggest", requireAuth, AiController.suggest);
router.post("/preview-task-list", requireAuth, AiController.previewTaskList);

export default router;
